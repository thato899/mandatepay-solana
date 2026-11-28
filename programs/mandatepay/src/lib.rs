use anchor_lang::prelude::*;
use anchor_spl::token::{self, Mint, Token, TokenAccount, TransferChecked};

// Run `anchor keys sync` after copying this workspace into the generated local scaffold.
declare_id!("11111111111111111111111111111111");

#[program]
pub mod mandatepay {
    use super::*;

    pub fn initialize_policy(
        ctx: Context<InitializePolicy>,
        policy_id: u64,
        agent: Pubkey,
        recipient: Pubkey,
        max_payment: u64,
        budget: u64,
        expires_at: i64,
    ) -> Result<()> {
        require!(agent != Pubkey::default(), MandateError::InvalidAddress);
        require!(recipient != Pubkey::default(), MandateError::InvalidAddress);
        require!(
            max_payment > 0 && budget >= max_payment,
            MandateError::InvalidLimit
        );
        require!(
            expires_at > Clock::get()?.unix_timestamp,
            MandateError::Expired
        );
        let policy = &mut ctx.accounts.policy;
        policy.owner = ctx.accounts.owner.key();
        policy.agent = agent;
        policy.recipient = recipient;
        policy.mint = ctx.accounts.mint.key();
        policy.policy_id = policy_id;
        policy.max_payment = max_payment;
        policy.budget = budget;
        policy.spent = 0;
        policy.expires_at = expires_at;
        policy.bump = ctx.bumps.policy;
        policy.revoked = false;
        Ok(())
    }

    pub fn pay(ctx: Context<Pay>, amount: u64) -> Result<()> {
        let policy = &mut ctx.accounts.policy;
        require!(!policy.revoked, MandateError::Revoked);
        require!(
            Clock::get()?.unix_timestamp < policy.expires_at,
            MandateError::Expired
        );
        require!(
            amount > 0 && amount <= policy.max_payment,
            MandateError::InvalidLimit
        );
        let new_spent = policy
            .spent
            .checked_add(amount)
            .ok_or(MandateError::Overflow)?;
        require!(new_spent <= policy.budget, MandateError::OverBudget);

        let owner = policy.owner;
        let id = policy.policy_id.to_le_bytes();
        let bump = [policy.bump];
        let signer: &[&[u8]] = &[b"policy", owner.as_ref(), id.as_ref(), bump.as_ref()];
        token::transfer_checked(
            CpiContext::new_with_signer(
                ctx.accounts.token_program.to_account_info(),
                TransferChecked {
                    from: ctx.accounts.vault.to_account_info(),
                    mint: ctx.accounts.mint.to_account_info(),
                    to: ctx.accounts.destination.to_account_info(),
                    authority: policy.to_account_info(),
                },
                &[signer],
            ),
            amount,
            ctx.accounts.mint.decimals,
        )?;
        policy.spent = new_spent;
        Ok(())
    }

    pub fn revoke_and_withdraw(ctx: Context<RevokeAndWithdraw>) -> Result<()> {
        let policy = &mut ctx.accounts.policy;
        policy.revoked = true;
        let remaining = ctx.accounts.vault.amount;
        if remaining > 0 {
            let owner = policy.owner;
            let id = policy.policy_id.to_le_bytes();
            let bump = [policy.bump];
            let signer: &[&[u8]] = &[b"policy", owner.as_ref(), id.as_ref(), bump.as_ref()];
            token::transfer_checked(
                CpiContext::new_with_signer(
                    ctx.accounts.token_program.to_account_info(),
                    TransferChecked {
                        from: ctx.accounts.vault.to_account_info(),
                        mint: ctx.accounts.mint.to_account_info(),
                        to: ctx.accounts.owner_tokens.to_account_info(),
                        authority: policy.to_account_info(),
                    },
                    &[signer],
                ),
                remaining,
                ctx.accounts.mint.decimals,
            )?;
        }
        Ok(())
    }
}

#[derive(Accounts)]
#[instruction(policy_id: u64)]
pub struct InitializePolicy<'info> {
    #[account(mut)]
    pub owner: Signer<'info>,
    #[account(
        init,
        payer = owner,
        space = 8 + Policy::INIT_SPACE,
        seeds = [b"policy", owner.key().as_ref(), &policy_id.to_le_bytes()],
        bump
    )]
    pub policy: Account<'info, Policy>,
    #[account(
        init,
        payer = owner,
        token::mint = mint,
        token::authority = policy,
        seeds = [b"vault", policy.key().as_ref()],
        bump
    )]
    pub vault: Account<'info, TokenAccount>,
    pub mint: Account<'info, Mint>,
    pub token_program: Program<'info, Token>,
    pub system_program: Program<'info, System>,
    pub rent: Sysvar<'info, Rent>,
}

#[derive(Accounts)]
pub struct Pay<'info> {
    pub agent: Signer<'info>,
    #[account(
        mut,
        seeds = [b"policy", policy.owner.as_ref(), &policy.policy_id.to_le_bytes()],
        bump = policy.bump,
        has_one = agent @ MandateError::Unauthorized,
        has_one = mint @ MandateError::WrongMint
    )]
    pub policy: Account<'info, Policy>,
    #[account(mut, seeds = [b"vault", policy.key().as_ref()], bump, token::mint = mint, token::authority = policy)]
    pub vault: Account<'info, TokenAccount>,
    #[account(mut, constraint = destination.owner == policy.recipient @ MandateError::WrongRecipient, token::mint = mint)]
    pub destination: Account<'info, TokenAccount>,
    pub mint: Account<'info, Mint>,
    pub token_program: Program<'info, Token>,
}

#[derive(Accounts)]
pub struct RevokeAndWithdraw<'info> {
    pub owner: Signer<'info>,
    #[account(
        mut,
        seeds = [b"policy", owner.key().as_ref(), &policy.policy_id.to_le_bytes()],
        bump = policy.bump,
        has_one = owner @ MandateError::Unauthorized,
        has_one = mint @ MandateError::WrongMint
    )]
    pub policy: Account<'info, Policy>,
    #[account(mut, seeds = [b"vault", policy.key().as_ref()], bump, token::mint = mint, token::authority = policy)]
    pub vault: Account<'info, TokenAccount>,
    #[account(mut, constraint = owner_tokens.owner == owner.key() @ MandateError::Unauthorized, token::mint = mint)]
    pub owner_tokens: Account<'info, TokenAccount>,
    pub mint: Account<'info, Mint>,
    pub token_program: Program<'info, Token>,
}

#[account]
#[derive(InitSpace)]
pub struct Policy {
    pub owner: Pubkey,
    pub agent: Pubkey,
    pub recipient: Pubkey,
    pub mint: Pubkey,
    pub policy_id: u64,
    pub max_payment: u64,
    pub budget: u64,
    pub spent: u64,
    pub expires_at: i64,
    pub bump: u8,
    pub revoked: bool,
}

#[error_code]
pub enum MandateError {
    #[msg("Only the configured wallet may perform this action")]
    Unauthorized,
    #[msg("Policy expired")]
    Expired,
    #[msg("Policy revoked")]
    Revoked,
    #[msg("Payment exceeds the policy budget")]
    OverBudget,
    #[msg("Invalid payment or budget limit")]
    InvalidLimit,
    #[msg("Token mint does not match the policy")]
    WrongMint,
    #[msg("Destination wallet does not match the policy")]
    WrongRecipient,
    #[msg("Arithmetic overflow")]
    Overflow,
    #[msg("Invalid wallet address")]
    InvalidAddress,
}


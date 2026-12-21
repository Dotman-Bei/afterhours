use soroban_sdk::contracterror;

/// Stable error codes. `src/desk/errors.ts` mirrors them and a test checks the two match.
#[contracterror]
#[derive(Copy, Clone, Debug, Eq, PartialEq, PartialOrd, Ord)]
#[repr(u32)]
pub enum DeskError {
    ConfigInvalid = 1,
    InvalidAmount = 2,
    DeskNotAuthorized = 3,
    SellerNotAuthorized = 4,
    NavUnavailable = 5,
    NavInvalid = 6,
    NavStale = 7,
    NavMoved = 8,
    InsufficientCash = 9,
    SlippageExceeded = 10,
    ZeroOutput = 11,
    InsufficientShares = 12,
    InsufficientInventory = 13,
    UnknownRedemption = 14,
    NotYetDue = 15,
    AlreadyOverdue = 16,
    MathOverflow = 17,
}

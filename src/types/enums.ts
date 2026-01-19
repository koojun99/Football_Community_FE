// 즐겨찾기 타입
export enum FavoriteType {
  TEAM = "TEAM",
  LEAGUE = "LEAGUE",
}

// 경기 상태
export enum FixtureStatus {
  TBD = "TBD", // Time To Be Defined
  NS = "NS", // Not Started
  H1 = "H1", // First Half, Kick Off
  HT = "HT", // Halftime
  H2 = "H2", // Second Half, 2nd Half Started
  ET = "ET", // Extra Time
  BT = "BT", // Break Time
  P = "P", // Penalty In Progress
  SUSP = "SUSP", // Match Suspended
  INT = "INT", // Match Interrupted
  FT = "FT", // Match Finished
  AET = "AET", // Match Finished After Extra Time
  PEN = "PEN", // Match Finished After Penalty Shootout
  PST = "PST", // Match Postponed
  CANC = "CANC", // Match Cancelled
  ABD = "ABD", // Match Abandoned
  AWD = "AWD", // Technical Loss
  WO = "WO", // WalkOver
  LIVE = "LIVE", // In Progress
}

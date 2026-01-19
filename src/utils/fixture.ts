import { FixtureStatus } from "@/types/enums";

/**
 * 경기가 종료되었는지 확인
 */
export function isFinishedFixture(fixtureStatus: string | FixtureStatus): boolean {
  const finishedStatuses = ["FT", "AET", "PEN", "CANC", "ABD", "AWD", "WO"];
  return finishedStatuses.includes(String(fixtureStatus));
}

/**
 * 경기가 진행 중인지 확인
 */
export function isInProgressFixture(fixtureStatus: string | FixtureStatus): boolean {
  const inProgressStatuses = [
    "H1",
    "H2",
    "ET",
    "BT",
    "P",
    "SUSP",
    "INT",
    "LIVE",
  ];
  return inProgressStatuses.includes(String(fixtureStatus));
}

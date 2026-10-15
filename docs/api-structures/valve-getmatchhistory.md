# Valve API - GetMatchHistory

**Endpoint:** `GET /IDOTA2Match_570/GetMatchHistory/v1/`

**Official Documentation:** https://wiki.teamfortress.com/wiki/WebAPI/GetMatchHistory

## Response Structure

```json
{
  "result": {
    "status": <number>,           // 1 = Success, 15 = User hasn't allowed match history
    "statusDetail": <string>,     // Message explaining non-success status
    "num_results": <number>,      // Count of matches in current response
    "total_results": <number>,    // Total matches matching the query parameters
    "results_remaining": <number>, // Remaining matches available for retrieval
    "matches": [<Match>]          // Array of match objects
  }
}
```

## Match Object

| Field | Type | Description | Present? |
|-------|------|-------------|----------|
| `match_id` | uint64 | Unique identifier for the match | ✅ |
| `match_seq_num` | uint64 | Sequence number, representing the order in which matches were recorded | ✅ |
| `start_time` | uint32 | Unix timestamp when match began | ✅ |
| `lobby_type` | int32 | Match type (0=Public, 1=Practice, 2=Tournament, 7=Ranked, etc.) | ✅ |
| `radiant_team_id` | uint32 | Radiant team ID (0 if not a team match) | ✅ |
| `dire_team_id` | uint32 | Dire team ID (0 if not a team match) | ✅ |
| `players` | array | Array of player objects (10 players) | ✅ |
| `duration` | uint32 | Match duration in seconds | ❌ |
| `game_mode` | uint32 | Game mode ID | ❌ |
| `radiant_win` | boolean | Whether Radiant team won | ❌ |

## Player Object (within players array)

| Field | Type | Description | Present? |
|-------|------|-------------|----------|
| `account_id` | uint32 | 32-bit Steam account ID | ✅ |
| `player_slot` | uint8 | Encodes team (0-127=Radiant, 128-255=Dire) and position | ✅ |
| `team_number` | uint8 | Team number (0=Radiant, 1=Dire) | ✅ |
| `team_slot` | uint8 | Position within team (0-4) | ✅ |
| `hero_id` | uint32 | Hero's unique identifier | ✅ |
| `hero_variant` | uint32 | Hero facet/variant (1-indexed) | ✅ |
| `kills` | uint32 | Number of kills | ❌ |
| `deaths` | uint32 | Number of deaths | ❌ |
| `assists` | uint32 | Number of assists | ❌ |
| `last_hits` | uint32 | Creep last hits | ❌ |
| `denies` | uint32 | Creep denies | ❌ |
| `gold_per_min` | uint32 | Gold per minute | ❌ |
| `xp_per_min` | uint32 | Experience per minute | ❌ |
| `level` | uint32 | Final level | ❌ |
| `hero_damage` | uint32 | Hero damage dealt | ❌ |
| `tower_damage` | uint32 | Tower damage dealt | ❌ |
| `hero_healing` | uint32 | Hero healing done | ❌ |
| `item_0` through `item_5` | uint32 | Items in inventory slots | ❌ |
| `backpack_0` through `backpack_2` | uint32 | Items in backpack slots | ❌ |
| `item_neutral` | uint32 | Neutral item | ❌ |
| `net_worth` | uint32 | Final net worth | ❌ |
| `ability_upgrades` | array | Ability upgrade progression | ❌ |

## What's Available

✅ **Basic Match Metadata:**
- Match ID and sequence number
- Start time
- Lobby type
- Team IDs (for organized matches)

✅ **Player Identity:**
- Account IDs for all 10 players
- Hero selections
- Team assignments (Radiant/Dire)
- Position within team

## What's Missing

❌ **Match Outcome:**
- Duration
- Game mode
- Which team won

❌ **Player Statistics:**
- Kills, deaths, assists
- Farm stats (last hits, denies, gold/xp per min)
- Combat stats (hero damage, tower damage, healing)
- Final level and net worth
- Items and ability builds

## Use Cases

**Good for:**
- Getting list of match IDs for a player
- Finding which heroes were played
- Team composition analysis
- Match history pagination

**NOT good for:**
- Match statistics or analysis
- Win/loss tracking
- Performance metrics
- Item builds

## Notes

- This endpoint returns **minimal data** compared to GetMatchDetails
- GetMatchDetails endpoint provides all missing fields BUT returns 500 errors
- For complete match data, use **OpenDota API** instead
- Anonymous players show account_id as `4294967295` (2^32 - 1)

# OpenDota API - Player Matches

**Endpoint:** `GET /api/players/{account_id}/matches`

**Official Documentation:** https://docs.opendota.com/#tag/players/paths/~1players~1%7Baccount_id%7D~1matches/get

## Response Structure

Returns an **array of match objects** (no wrapper):

```json
[
  {<Match>},
  {<Match>},
  ...
]
```

## Match Object

| Field | Type | Description | Present? |
|-------|------|-------------|----------|
| `match_id` | uint64 | Unique identifier for the match | ✅ |
| `player_slot` | uint8 | Encodes team (0-127=Radiant, 128-255=Dire) and position | ✅ |
| `radiant_win` | boolean | Whether Radiant team won | ✅ |
| `duration` | uint32 | Match duration in seconds | ✅ |
| `game_mode` | uint32 | Game mode ID | ✅ |
| `lobby_type` | uint32 | Lobby type (0=Public, 7=Ranked, etc.) | ✅ |
| `hero_id` | uint32 | Hero's unique identifier | ✅ |
| `start_time` | uint32 | Unix timestamp when match began | ✅ |
| `version` | uint32 | Parse version (null if not parsed) | ✅ |
| `kills` | uint32 | Number of kills by this player | ✅ |
| `deaths` | uint32 | Number of deaths by this player | ✅ |
| `assists` | uint32 | Number of assists by this player | ✅ |
| `average_rank` | uint32 | Average rank of the match | ✅ |
| `leaver_status` | uint32 | Leaver status (0=didn't leave, 2+=abandoned) | ✅ |
| `party_size` | uint32 | Size of party (null if solo) | ✅ |
| `hero_variant` | uint32 | Hero facet/variant (1-indexed) | ✅ |

## Query Parameters

| Parameter | Type | Description | Default |
|-----------|------|-------------|---------|
| `limit` | number | Number of matches to return | 20 |
| `offset` | number | Offset for pagination | 0 |
| `win` | 0 or 1 | Filter by wins (1) or losses (0) | - |
| `patch` | number | Filter by patch ID | - |
| `game_mode` | number | Filter by game mode | - |
| `lobby_type` | number | Filter by lobby type | - |
| `hero_id` | number | Filter by hero | - |
| `with_hero_id` | number | Filter matches with specific allied hero | - |
| `against_hero_id` | number | Filter matches against specific enemy hero | - |

## What's Available

✅ **Match Metadata:**
- Match ID
- Start time
- Duration
- Game mode and lobby type
- Which team won

✅ **Player Performance (for queried player only):**
- Hero played
- Kills, deaths, assists
- Team assignment
- Leaver status
- Party size

✅ **Match Context:**
- Average rank
- Hero variant/facet

## What's Missing

❌ **Advanced Player Stats:**
- Last hits, denies
- Gold per minute, XP per minute
- Hero damage, tower damage, healing
- Final level and net worth
- Items (any slot)
- Ability upgrades

❌ **All Players:**
- Only returns stats for the queried player
- Does NOT include data for other 9 players in match

❌ **Match Details:**
- No team scores
- No match sequence number
- No team IDs

## Comparison with Valve GetMatchHistory

| Feature | Valve GetMatchHistory | OpenDota Player Matches |
|---------|----------------------|------------------------|
| Match ID | ✅ | ✅ |
| Start time | ✅ | ✅ |
| Lobby type | ✅ | ✅ |
| Duration | ❌ | ✅ |
| Game mode | ❌ | ✅ |
| Radiant win | ❌ | ✅ |
| Hero ID | ✅ | ✅ |
| Player slot | ✅ | ✅ |
| Kills/Deaths/Assists | ❌ | ✅ |
| All 10 players | ✅ | ❌ |

## Use Cases

**Good for:**
- Getting match list with basic stats (K/D/A)
- Win/loss tracking
- Hero performance overview
- Quick match history with outcomes
- Filtering by hero, game mode, etc.

**NOT good for:**
- Detailed player statistics (items, farm, damage)
- Analyzing all 10 players in a match
- Team composition analysis (doesn't show all heroes)

## Notes

- **Better than Valve GetMatchHistory** for individual player stats
- **Worse than OpenDota Match Details** for complete match analysis
- Use this for **quick match lists** with basic K/D/A
- Use **Match Details endpoint** for full match analysis
- Pagination uses offset (not match_id like Valve)
- Rate limit: 60 req/min (free), 1200 req/min (with API key)

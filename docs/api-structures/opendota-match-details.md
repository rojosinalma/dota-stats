# OpenDota API - Match Details

**Endpoint:** `GET /api/matches/{match_id}`

**Official Documentation:** https://docs.opendota.com/#tag/matches/paths/~1matches~1%7Bmatch_id%7D/get

## Response Structure

Returns a **single match object** with complete details:

```json
{
  // Top-level match fields
  "match_id": <uint64>,
  "duration": <uint32>,
  "start_time": <uint32>,
  // ... more match fields

  "players": [
    {<Player>},  // 10 player objects
    {<Player>},
    ...
  ]
}
```

## Top-Level Match Fields

| Field | Type | Description | Present? |
|-------|------|-------------|----------|
| `match_id` | uint64 | Unique match identifier | ✅ |
| `duration` | uint32 | Match duration in seconds | ✅ |
| `start_time` | uint32 | Unix timestamp when match began | ✅ |
| `game_mode` | uint32 | Game mode ID | ✅ |
| `lobby_type` | uint32 | Lobby type (0=Public, 7=Ranked, etc.) | ✅ |
| `radiant_win` | boolean | Whether Radiant team won | ✅ |
| `radiant_score` | uint32 | Radiant team kills | ✅ |
| `dire_score` | uint32 | Dire team kills | ✅ |
| `match_seq_num` | uint64 | Match sequence number | ✅ |
| `cluster` | uint32 | Server cluster | ✅ |
| `region` | uint32 | Server region | ✅ |
| `skill` | uint32 | Skill bracket (1=Normal, 2=High, 3=Very High) | ✅ |
| `human_players` | uint32 | Number of human players | ✅ |
| `leagueid` | uint32 | League ID (0 if not a league match) | ✅ |
| `radiant_team_id` | uint32 | Radiant team ID | ✅ |
| `dire_team_id` | uint32 | Dire team ID | ✅ |
| `version` | uint32 | Parse version | ✅ |
| `engine` | uint32 | Game engine version | ✅ |
| `first_blood_time` | uint32 | Time in seconds when first blood occurred | ✅ |
| `radiant_gold_adv` | array | Radiant gold advantage per minute | ✅ |
| `radiant_xp_adv` | array | Radiant XP advantage per minute | ✅ |
| `picks_bans` | array | Draft picks and bans | ✅ |
| `chat` | array | In-game chat messages | ✅ |

## Player Object (10 players total)

### Basic Info

| Field | Type | Description | Present? |
|-------|------|-------------|----------|
| `account_id` | uint32 | 32-bit Steam account ID | ✅ |
| `player_slot` | uint8 | Encodes team and position | ✅ |
| `hero_id` | uint32 | Hero's unique identifier | ✅ |
| `hero_variant` | uint32 | Hero facet/variant (1-indexed) | ✅ |
| `personaname` | string | Player's Steam name | ✅ |
| `isRadiant` | boolean | Whether player is on Radiant team | ✅ |
| `win` | uint8 | Binary 1 for win, 0 for loss | ✅ |
| `lose` | uint8 | Binary 1 for loss, 0 for win | ✅ |

### Core Stats

| Field | Type | Description | Present? |
|-------|------|-------------|----------|
| `kills` | uint32 | Number of kills | ✅ |
| `deaths` | uint32 | Number of deaths | ✅ |
| `assists` | uint32 | Number of assists | ✅ |
| `last_hits` | uint32 | Creep last hits | ✅ |
| `denies` | uint32 | Creep denies | ✅ |
| `gold_per_min` | uint32 | Gold per minute | ✅ |
| `xp_per_min` | uint32 | Experience per minute | ✅ |
| `level` | uint32 | Final level | ✅ |
| `net_worth` | uint32 | Final net worth | ✅ |
| `gold` | uint32 | Gold at end of game | ✅ |
| `gold_spent` | uint32 | Total gold spent | ✅ |
| `total_gold` | uint32 | Total gold earned | ✅ |
| `total_xp` | uint32 | Total experience earned | ✅ |

### Combat Stats

| Field | Type | Description | Present? |
|-------|------|-------------|----------|
| `hero_damage` | uint32 | Hero damage dealt | ✅ |
| `tower_damage` | uint32 | Tower damage dealt | ✅ |
| `hero_healing` | uint32 | Hero healing done | ✅ |
| `stuns` | number | Total stun duration | ✅ |

### Items

| Field | Type | Description | Present? |
|-------|------|-------------|----------|
| `item_0` | uint32 | Item in slot 0 | ✅ |
| `item_1` | uint32 | Item in slot 1 | ✅ |
| `item_2` | uint32 | Item in slot 2 | ✅ |
| `item_3` | uint32 | Item in slot 3 | ✅ |
| `item_4` | uint32 | Item in slot 4 | ✅ |
| `item_5` | uint32 | Item in slot 5 | ✅ |
| `backpack_0` | uint32 | Backpack slot 0 | ✅ |
| `backpack_1` | uint32 | Backpack slot 1 | ✅ |
| `backpack_2` | uint32 | Backpack slot 2 | ✅ |
| `item_neutral` | uint32 | Neutral item | ✅ |

### Advanced Stats

| Field | Type | Description | Present? |
|-------|------|-------------|----------|
| `lane` | uint32 | Lane assignment | ✅ |
| `lane_role` | uint32 | Lane role | ✅ |
| `is_roaming` | boolean | Whether player roamed | ✅ |
| `rank_tier` | uint32 | Player's rank tier | ✅ |
| `leaver_status` | uint32 | Leaver status | ✅ |
| `party_id` | uint32 | Party identifier | ✅ |
| `ability_upgrades_arr` | array | Ability upgrade sequence | ✅ |
| `purchase_log` | array | Items purchased over time | ✅ |
| `kills_log` | array | Kills with timestamps | ✅ |
| `buyback_log` | array | Buybacks with timestamps | ✅ |
| `obs_placed` | uint32 | Observer wards placed | ✅ |
| `sen_placed` | uint32 | Sentry wards placed | ✅ |
| `camps_stacked` | uint32 | Camps stacked | ✅ |
| `rune_pickups` | uint32 | Runes picked up | ✅ |
| `tower_kills` | uint32 | Towers killed | ✅ |
| `neutral_kills` | uint32 | Neutral creeps killed | ✅ |
| `courier_kills` | uint32 | Couriers killed | ✅ |
| `ancient_kills` | uint32 | Ancient creeps killed | ✅ |
| `roshan_kills` | uint32 | Roshan kills (last hits) | ✅ |

### Efficiency & Performance

| Field | Type | Description | Present? |
|-------|------|-------------|----------|
| `kda` | number | KDA ratio | ✅ |
| `kills_per_min` | number | Kills per minute | ✅ |
| `lane_efficiency` | number | Lane efficiency | ✅ |
| `lane_efficiency_pct` | number | Lane efficiency percentage | ✅ |
| `actions_per_min` | uint32 | Actions per minute (APM) | ✅ |

### Time-Series Data

| Field | Type | Description | Present? |
|-------|------|-------------|----------|
| `times` | array | Time markers for other arrays | ✅ |
| `gold_t` | array | Gold over time | ✅ |
| `xp_t` | array | Experience over time | ✅ |
| `lh_t` | array | Last hits over time | ✅ |
| `dn_t` | array | Denies over time | ✅ |

### Detailed Logs

| Field | Type | Description | Present? |
|-------|------|-------------|----------|
| `damage` | object | Damage dealt breakdown | ✅ |
| `damage_taken` | object | Damage taken breakdown | ✅ |
| `ability_uses` | object | Abilities used and count | ✅ |
| `item_uses` | object | Items used and count | ✅ |
| `connection_log` | array | Disconnects/reconnects | ✅ |
| `lane_pos` | object | Lane position data | ✅ |
| `obs_log` | array | Observer ward placements | ✅ |
| `sen_log` | array | Sentry ward placements | ✅ |

## What's Available

✅ **Complete Match Data:**
- All match metadata
- Match outcome and scores
- Draft information
- Timeline data (gold/XP advantages)

✅ **All 10 Players:**
- Complete stats for every player
- Items, abilities, performance metrics
- Combat stats, farm stats, support stats
- Time-series data and detailed logs

✅ **Everything You Need:**
- This endpoint provides **ALL** data needed
- No need for additional API calls
- Parsed from replay files

## What's Missing

❌ Nothing significant for match analysis

## Comparison with Other Endpoints

| Feature | Valve GetMatchHistory | OpenDota Player Matches | OpenDota Match Details |
|---------|----------------------|------------------------|----------------------|
| Match metadata | Partial | Full | Full |
| Duration | ❌ | ✅ | ✅ |
| Game mode | ❌ | ✅ | ✅ |
| Radiant win | ❌ | ✅ | ✅ |
| Kills/Deaths/Assists | ❌ | ✅ (player only) | ✅ (all 10) |
| Farm stats | ❌ | ❌ | ✅ |
| Items | ❌ | ❌ | ✅ |
| Combat stats | ❌ | ❌ | ✅ |
| All 10 players | ✅ (IDs only) | ❌ | ✅ (full stats) |
| Ability builds | ❌ | ❌ | ✅ |
| Time-series data | ❌ | ❌ | ✅ |

## Use Cases

**Perfect for:**
- Complete match analysis
- Player performance tracking
- Team composition analysis
- Detailed statistics
- Replay-level data without downloading replay

**Required for:**
- Populating database with full match details
- Any analysis requiring items, farm, or combat stats
- Analyzing all 10 players in a match

## Notes

- **Most complete** data source available
- Requires match to be **parsed** (version field non-null)
- Unparsed matches have limited data
- Can be slow for very recent matches (parsing delay)
- Rate limit: 60 req/min (free), 1200 req/min (with API key)
- **This is the endpoint to use** for complete match data

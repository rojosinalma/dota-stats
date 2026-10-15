# Dota 2 API Structures Reference

This directory contains documentation for the API endpoints used in this project.

## Available APIs

### Valve Steam Web API
- **GetMatchHistory** - Get list of matches for a player
- ~~GetMatchDetails~~ - **DEPRECATED** (returns 500 errors)

### OpenDota API
- **GET /players/{account_id}/matches** - Get match list with basic stats
- **GET /matches/{match_id}** - Get complete match details

## Quick Comparison

| Feature | Valve GetMatchHistory | OpenDota Player Matches | OpenDota Match Details |
|---------|----------------------|------------------------|----------------------|
| **Data Completeness** | ⭐ Minimal | ⭐⭐ Basic | ⭐⭐⭐⭐⭐ Complete |
| **Use Case** | Match IDs list | Quick match history | Full analysis |
| **Rate Limit** | 100,000/day | 60/min (free) | 60/min (free) |
| **API Key Required** | Yes | No (optional) | No (optional) |

### Match Metadata

| Field | Valve GetMatchHistory | OpenDota Player Matches | OpenDota Match Details |
|-------|----------------------|------------------------|----------------------|
| Match ID | ✅ | ✅ | ✅ |
| Match seq num | ✅ | ❌ | ✅ |
| Start time | ✅ | ✅ | ✅ |
| Duration | ❌ | ✅ | ✅ |
| Game mode | ❌ | ✅ | ✅ |
| Lobby type | ✅ | ✅ | ✅ |
| Radiant win | ❌ | ✅ | ✅ |
| Radiant score | ❌ | ❌ | ✅ |
| Dire score | ❌ | ❌ | ✅ |

### Player Data

| Field | Valve GetMatchHistory | OpenDota Player Matches | OpenDota Match Details |
|-------|----------------------|------------------------|----------------------|
| Account ID | ✅ (all 10) | ✅ (player only) | ✅ (all 10) |
| Player slot | ✅ | ✅ | ✅ |
| Hero ID | ✅ | ✅ | ✅ |
| Hero variant | ✅ | ✅ | ✅ |
| Kills | ❌ | ✅ (player only) | ✅ (all 10) |
| Deaths | ❌ | ✅ (player only) | ✅ (all 10) |
| Assists | ❌ | ✅ (player only) | ✅ (all 10) |
| Last hits | ❌ | ❌ | ✅ (all 10) |
| Denies | ❌ | ❌ | ✅ (all 10) |
| Gold per min | ❌ | ❌ | ✅ (all 10) |
| XP per min | ❌ | ❌ | ✅ (all 10) |
| Level | ❌ | ❌ | ✅ (all 10) |
| Net worth | ❌ | ❌ | ✅ (all 10) |

### Items & Abilities

| Field | Valve GetMatchHistory | OpenDota Player Matches | OpenDota Match Details |
|-------|----------------------|------------------------|----------------------|
| Items (0-5) | ❌ | ❌ | ✅ |
| Backpack | ❌ | ❌ | ✅ |
| Neutral item | ❌ | ❌ | ✅ |
| Ability upgrades | ❌ | ❌ | ✅ |

### Combat Stats

| Field | Valve GetMatchHistory | OpenDota Player Matches | OpenDota Match Details |
|-------|----------------------|------------------------|----------------------|
| Hero damage | ❌ | ❌ | ✅ |
| Tower damage | ❌ | ❌ | ✅ |
| Hero healing | ❌ | ❌ | ✅ |
| Detailed damage logs | ❌ | ❌ | ✅ |

## Recommendations

### For Match History List
```
Use: OpenDota /players/{account_id}/matches
Why: Includes K/D/A, duration, game mode, radiant_win
Better than: Valve GetMatchHistory (missing these fields)
```

### For Complete Match Data
```
Use: OpenDota /matches/{match_id}
Why: Complete data for all 10 players including items, stats, logs
Required for: Database population, detailed analysis
```

### DO NOT Use
```
Avoid: Valve GetMatchDetails
Why: Returns 500 errors (deprecated/broken)
```

## Database Schema Notes

Our database schema follows **Valve's data model**:
- Field names match Valve conventions
- When using OpenDota data, we normalize it to Valve format
- This ensures consistency regardless of API source

## Implementation Strategy

### Current Approach

**For Valve users:**
- ❌ GetMatchHistory → Very limited data, many NULL fields in DB
- ❌ GetMatchDetails → Returns 500 errors

**Problem:** Valve users get incomplete match data

### Recommended Approach

**Option 1: Use OpenDota for Everyone**
```python
# For both Valve and OpenDota users:
1. Get match list: OpenDota /players/{account_id}/matches
2. Get match details: OpenDota /matches/{match_id}
3. Normalize to Valve format
4. Save to database
```

**Option 2: Hybrid (Best of Both)**
```python
# For Valve users only:
1. Get match IDs: Valve GetMatchHistory (fast, official API)
2. Get match details: OpenDota /matches/{match_id}
3. Merge data, normalize to Valve format
4. Save to database
```

### Normalization

When using OpenDota data, map fields to Valve format:
```python
valve_format = {
    "match_id": opendota_data["match_id"],
    "duration": opendota_data["duration"],
    "game_mode": opendota_data["game_mode"],
    "lobby_type": opendota_data["lobby_type"],
    "radiant_win": opendota_data["radiant_win"],
    "players": [
        {
            "account_id": player["account_id"],
            "player_slot": player["player_slot"],
            "hero_id": player["hero_id"],
            "kills": player["kills"],
            "deaths": player["deaths"],
            # ... map all fields
        }
        for player in opendota_data["players"]
    ]
}
```

## File Descriptions

- **valve-getmatchhistory.md** - Valve's GetMatchHistory endpoint structure
- **opendota-player-matches.md** - OpenDota's player matches endpoint
- **opendota-match-details.md** - OpenDota's complete match details endpoint
- **README.md** - This file, comparison and recommendations

## Rate Limits

### Valve Steam Web API
- 100,000 calls per day per API key
- No per-minute limit
- Requires Steam Web API key

### OpenDota API
- **Free tier:** 60 requests/minute, 2,000 requests/day
- **With API key (Premium):** 1,200 requests/minute, unlimited daily
- API key costs: Varies, check https://www.opendota.com/api-keys

## Cost Analysis

### Full Sync (1000 matches)

**Valve Only (broken):**
- GetMatchHistory: ~10 calls (paginated)
- GetMatchDetails: 1000 calls → **500 errors** ❌

**OpenDota:**
- Player Matches: ~10 calls (paginated)
- Match Details: 1000 calls
- **Total:** 1010 calls
- **Time:** ~17 minutes (60 calls/min) or ~1 minute (1200 calls/min with key)

## Conclusion

**Use OpenDota API for complete match data:**
- ✅ Works (unlike Valve GetMatchDetails)
- ✅ Complete data for all 10 players
- ✅ Includes all stats, items, and combat data
- ✅ Free tier sufficient for most use cases
- ✅ Can be normalized to Valve format

**Valve GetMatchHistory is too limited:**
- ❌ Missing duration, game mode, radiant_win
- ❌ Missing all player stats (K/D/A, items, etc.)
- ❌ Only useful for match ID list

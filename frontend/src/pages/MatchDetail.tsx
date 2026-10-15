import { useParams, Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { matchesAPI, heroesAPI } from '../services/api'
import {
  formatKDA,
  formatDuration,
  formatDate,
  getGameModeName,
  getLobbyTypeName,
  formatNumber,
} from '../utils/formatters'
import './MatchDetail.css'

export default function MatchDetail() {
  const { matchId } = useParams()

  const { data: match, isLoading } = useQuery({
    queryKey: ['match', matchId],
    queryFn: async () => {
      const response = await matchesAPI.getMatch(Number(matchId))
      return response.data
    },
  })

  const { data: heroes } = useQuery({
    queryKey: ['heroes'],
    queryFn: async () => {
      const response = await heroesAPI.getHeroes()
      return response.data
    },
  })

  const getHeroName = (heroId: number | null | undefined) => {
    if (!heroId || !heroes) return '-'
    const hero = heroes.find((h: any) => h.id === heroId)
    return hero ? hero.localized_name : `Hero ${heroId}`
  }

  if (isLoading) {
    return (
      <div className="loading-screen">
        <div className="spinner"></div>
      </div>
    )
  }

  if (!match) {
    return <div>Match not found</div>
  }

  const isStub = match.has_details === null || match.has_details === false
  const won = match.radiant_team === match.radiant_win

  return (
    <div className="match-detail-page">
      <div className="breadcrumb">
        <Link to="/matches" className="breadcrumb-link">
          Matches
        </Link>
        <span className="breadcrumb-separator">/</span>
        <span>Match {match.id}</span>
      </div>

      {isStub && (
        <div className="card stub-notice">
          <h3>⚠️ Limited Match Data</h3>
          <p>
            Full match details have not been fetched yet. Only basic information from match
            history is available. Go to Settings to sync match details.
          </p>
        </div>
      )}

      <div className="card match-header">
        {!isStub && match.radiant_win !== null && (
          <div className="match-result-banner" data-result={won ? 'win' : 'loss'}>
            <h1>{won ? 'Victory' : 'Defeat'}</h1>
            <p>{match.game_mode ? getGameModeName(match.game_mode) : 'Unknown Mode'}</p>
          </div>
        )}

        <div className="match-info-grid">
          <div className="info-item">
            <div className="info-label">Match ID</div>
            <div className="info-value">{match.id}</div>
          </div>
          {match.match_seq_num && (
            <div className="info-item">
              <div className="info-label">Sequence Number</div>
              <div className="info-value">{match.match_seq_num}</div>
            </div>
          )}
          {match.duration && (
            <div className="info-item">
              <div className="info-label">Duration</div>
              <div className="info-value">{formatDuration(match.duration)}</div>
            </div>
          )}
          {match.start_time && (
            <div className="info-item">
              <div className="info-label">Date</div>
              <div className="info-value">{formatDate(match.start_time)}</div>
            </div>
          )}
          {match.lobby_type !== null && match.lobby_type !== undefined && (
            <div className="info-item">
              <div className="info-label">Lobby Type</div>
              <div className="info-value">{getLobbyTypeName(match.lobby_type)}</div>
            </div>
          )}
          {match.game_mode && (
            <div className="info-item">
              <div className="info-label">Game Mode</div>
              <div className="info-value">{getGameModeName(match.game_mode)}</div>
            </div>
          )}
          {match.radiant_team_id && (
            <div className="info-item">
              <div className="info-label">Radiant Team ID</div>
              <div className="info-value">{match.radiant_team_id}</div>
            </div>
          )}
          {match.dire_team_id && (
            <div className="info-item">
              <div className="info-label">Dire Team ID</div>
              <div className="info-value">{match.dire_team_id}</div>
            </div>
          )}
        </div>
      </div>

      {!isStub && (
        <div className="stats-section">
          <h2>Your Performance</h2>
          <div className="performance-grid">
            <div className="card perf-card">
              <div className="perf-label">Hero</div>
              <div className="perf-value">
                {getHeroName(match.hero_id)}
              </div>
            </div>

            <div className="card perf-card">
              <div className="perf-label">KDA</div>
              <div className="perf-value">
                {formatKDA(match.kills || 0, match.deaths || 0, match.assists || 0)}
              </div>
              <div className="perf-ratio">
                {(match.deaths || 0) === 0
                  ? (match.kills || 0) + (match.assists || 0)
                  : (((match.kills || 0) + (match.assists || 0)) / (match.deaths || 1)).toFixed(2)}{' '}
                ratio
              </div>
            </div>

            <div className="card perf-card">
              <div className="perf-label">GPM / XPM</div>
              <div className="perf-value">
                {match.gold_per_min || 0} / {match.xp_per_min || 0}
              </div>
            </div>

            <div className="card perf-card">
              <div className="perf-label">Last Hits / Denies</div>
              <div className="perf-value">
                {match.last_hits || 0} / {match.denies || 0}
              </div>
            </div>

            <div className="card perf-card">
              <div className="perf-label">Hero Damage</div>
              <div className="perf-value">{formatNumber(match.hero_damage || 0)}</div>
            </div>

            <div className="card perf-card">
              <div className="perf-label">Tower Damage</div>
              <div className="perf-value">{formatNumber(match.tower_damage || 0)}</div>
            </div>

            <div className="card perf-card">
              <div className="perf-label">Healing</div>
              <div className="perf-value">{formatNumber(match.hero_healing || 0)}</div>
            </div>

            {match.level && (
              <div className="card perf-card">
                <div className="perf-label">Level</div>
                <div className="perf-value">{match.level}</div>
              </div>
            )}

            {match.net_worth && (
              <div className="card perf-card">
                <div className="perf-label">Net Worth</div>
                <div className="perf-value">{formatNumber(match.net_worth)}</div>
              </div>
            )}
          </div>
        </div>
      )}

      {isStub && match.hero_id && (
        <div className="stats-section">
          <h2>Basic Info</h2>
          <div className="performance-grid">
            <div className="card perf-card">
              <div className="perf-label">Hero</div>
              <div className="perf-value">{getHeroName(match.hero_id)}</div>
            </div>
            <div className="card perf-card">
              <div className="perf-label">Player Slot</div>
              <div className="perf-value">{match.player_slot ?? '-'}</div>
            </div>
            <div className="card perf-card">
              <div className="perf-label">Team</div>
              <div className="perf-value">
                {match.radiant_team !== null && match.radiant_team !== undefined
                  ? match.radiant_team
                    ? 'Radiant'
                    : 'Dire'
                  : '-'}
              </div>
            </div>
          </div>
        </div>
      )}

      {match.players && match.players.length > 0 && (
        <div className="card">
          <h2>All Players</h2>
          <table>
            <thead>
              <tr>
                <th>Team</th>
                <th>Hero</th>
                <th>K/D/A</th>
                <th>GPM/XPM</th>
                <th>Damage</th>
                <th>Net Worth</th>
              </tr>
            </thead>
            <tbody>
              {match.players.map((player: any, index: number) => (
                <tr key={index}>
                  <td>
                    <span className={player.player_slot < 128 ? 'team-radiant' : 'team-dire'}>
                      {player.player_slot < 128 ? 'Radiant' : 'Dire'}
                    </span>
                  </td>
                  <td>{getHeroName(player.hero_id)}</td>
                  <td>
                    {formatKDA(
                      player.kills || 0,
                      player.deaths || 0,
                      player.assists || 0
                    )}
                  </td>
                  <td className="text-secondary">
                    {player.gold_per_min || 0} / {player.xp_per_min || 0}
                  </td>
                  <td className="text-secondary">
                    {formatNumber(player.hero_damage || 0)}
                  </td>
                  <td className="text-secondary">
                    {formatNumber(player.net_worth || 0)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

import { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { matchesAPI, statsAPI, heroesAPI } from '../services/api'
import {
  formatKDA,
  formatDuration,
  formatDate,
  getGameModeName,
  getLobbyTypeName,
  calculateKDA,
  formatPercentage,
} from '../utils/formatters'
import './HeroDetail.css'

type SortField = 'date' | 'result' | 'mode' | 'kda' | 'gpm' | 'duration'
type SortDirection = 'asc' | 'desc'

export default function HeroDetail() {
  const { heroId } = useParams()
  const [page, setPage] = useState(1)
  const [sortField, setSortField] = useState<SortField>('date')
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc')

  // Fetch hero info
  const { data: heroes } = useQuery({
    queryKey: ['heroes'],
    queryFn: async () => {
      const response = await heroesAPI.getHeroes()
      return response.data
    },
  })

  const hero = heroes?.find((h: any) => h.id === Number(heroId))

  // Fetch hero stats
  const { data: heroStats } = useQuery({
    queryKey: ['stats', 'heroes', heroId],
    queryFn: async () => {
      const response = await statsAPI.getHeroStats({ limit: 200 })
      const allStats = response.data
      return allStats.find((stat: any) => stat.hero_id === Number(heroId))
    },
  })

  // Fetch matches for this hero
  const { data: matchesData, isLoading } = useQuery({
    queryKey: ['matches', 'hero', heroId, page],
    queryFn: async () => {
      const response = await matchesAPI.getMatches({
        page,
        page_size: 50,
        hero_id: Number(heroId),
        include_stubs: true,
      })
      return response.data
    },
  })

  const totalPages = matchesData ? Math.ceil(matchesData.total / matchesData.page_size) : 0

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc')
    } else {
      setSortField(field)
      setSortDirection('desc')
    }
  }

  const getSortIcon = (field: SortField) => {
    if (sortField !== field) return ' ↕'
    return sortDirection === 'asc' ? ' ↑' : ' ↓'
  }

  // Sort matches
  const sortedMatches = matchesData?.matches
    ? [...matchesData.matches].sort((a: any, b: any) => {
        let compareValue = 0
        const isStubA = a.has_details === null || a.has_details === false
        const isStubB = b.has_details === null || b.has_details === false

        // Always put stubs at the end if sorting by fields that require details
        if (isStubA && !isStubB && sortField !== 'date') return 1
        if (!isStubA && isStubB && sortField !== 'date') return -1

        switch (sortField) {
          case 'date':
            compareValue =
              new Date(a.start_time || 0).getTime() - new Date(b.start_time || 0).getTime()
            break
          case 'result':
            if (isStubA || isStubB) break
            const wonA = a.radiant_team === a.radiant_win ? 1 : 0
            const wonB = b.radiant_team === b.radiant_win ? 1 : 0
            compareValue = wonA - wonB
            break
          case 'mode':
            if (isStubA || isStubB) break
            compareValue = (a.game_mode || 0) - (b.game_mode || 0)
            break
          case 'kda':
            if (isStubA || isStubB) break
            const kdaA = calculateKDA(a.kills, a.deaths, a.assists)
            const kdaB = calculateKDA(b.kills, b.deaths, b.assists)
            compareValue = kdaA - kdaB
            break
          case 'gpm':
            if (isStubA || isStubB) break
            compareValue = (a.gold_per_min || 0) - (b.gold_per_min || 0)
            break
          case 'duration':
            if (isStubA || isStubB) break
            compareValue = (a.duration || 0) - (b.duration || 0)
            break
        }

        return sortDirection === 'asc' ? compareValue : -compareValue
      })
    : []

  if (!hero) {
    return (
      <div className="loading-screen">
        <div className="spinner"></div>
      </div>
    )
  }

  return (
    <div className="hero-detail-page">
      <div className="breadcrumb">
        <Link to="/heroes" className="breadcrumb-link">
          Heroes
        </Link>
        <span className="breadcrumb-separator">/</span>
        <span>{hero.localized_name}</span>
      </div>

      <div className="hero-header">
        <h1>{hero.localized_name}</h1>
        <p className="text-secondary">
          {matchesData?.total || 0} matches played
        </p>
      </div>

      {heroStats && (
        <div className="hero-stats-overview">
          <div className="card stat-card">
            <div className="stat-label">Games Played</div>
            <div className="stat-value">{heroStats.games_played}</div>
          </div>

          <div className="card stat-card">
            <div className="stat-label">Win Rate</div>
            <div className="stat-value">
              <span className={heroStats.win_rate >= 50 ? 'text-success' : 'text-danger'}>
                {formatPercentage(heroStats.win_rate)}
              </span>
            </div>
            <div className="stat-detail">{heroStats.wins}W - {heroStats.losses}L</div>
          </div>

          <div className="card stat-card">
            <div className="stat-label">Avg KDA</div>
            <div className="stat-value kda-highlight">{heroStats.avg_kda.toFixed(2)}</div>
            <div className="stat-detail">
              {heroStats.avg_kills.toFixed(1)} / {heroStats.avg_deaths.toFixed(1)} /{' '}
              {heroStats.avg_assists.toFixed(1)}
            </div>
          </div>

          <div className="card stat-card">
            <div className="stat-label">GPM / XPM</div>
            <div className="stat-value text-secondary">
              {heroStats.avg_gpm?.toFixed(0) || 0} / {heroStats.avg_xpm?.toFixed(0) || 0}
            </div>
          </div>

          <div className="card stat-card">
            <div className="stat-label">Hero Damage</div>
            <div className="stat-value text-secondary">
              {(heroStats.total_hero_damage || 0).toLocaleString()}
            </div>
          </div>

          <div className="card stat-card">
            <div className="stat-label">Tower Damage</div>
            <div className="stat-value text-secondary">
              {(heroStats.total_tower_damage || 0).toLocaleString()}
            </div>
          </div>
        </div>
      )}

      <div className="card">
        <h2>Match History</h2>

        {isLoading ? (
          <div className="loading-screen">
            <div className="spinner"></div>
          </div>
        ) : (
          <>
            <table>
              <thead>
                <tr>
                  <th>Match ID</th>
                  <th onClick={() => handleSort('date')} className="sortable">
                    Date{getSortIcon('date')}
                  </th>
                  <th onClick={() => handleSort('result')} className="sortable">
                    Result{getSortIcon('result')}
                  </th>
                  <th onClick={() => handleSort('mode')} className="sortable">
                    Mode{getSortIcon('mode')}
                  </th>
                  <th onClick={() => handleSort('kda')} className="sortable">
                    KDA{getSortIcon('kda')}
                  </th>
                  <th onClick={() => handleSort('gpm')} className="sortable">
                    GPM/XPM{getSortIcon('gpm')}
                  </th>
                  <th onClick={() => handleSort('duration')} className="sortable">
                    Duration{getSortIcon('duration')}
                  </th>
                </tr>
              </thead>
              <tbody>
                {sortedMatches.map((match: any) => {
                  const isStub = match.has_details === null || match.has_details === false

                  return (
                    <tr key={match.id} className={isStub ? 'stub-match' : ''}>
                      <td>
                        <Link to={`/matches/${match.id}`} className="match-id-link">
                          {match.id}
                        </Link>
                      </td>
                      <td className="text-secondary">
                        {match.start_time ? formatDate(match.start_time) : '-'}
                      </td>
                      <td>
                        {isStub ? (
                          <span className="text-secondary">-</span>
                        ) : (
                          <span
                            className={`match-result ${
                              match.radiant_team === match.radiant_win ? 'win' : 'loss'
                            }`}
                          >
                            {match.radiant_team === match.radiant_win ? 'Win' : 'Loss'}
                          </span>
                        )}
                      </td>
                      <td className="text-secondary">
                        {isStub ? '-' : getGameModeName(match.game_mode)}
                      </td>
                      <td>
                        {isStub ? (
                          <span className="text-secondary">-</span>
                        ) : (
                          <div className="kda-cell">
                            <div>{formatKDA(match.kills, match.deaths, match.assists)}</div>
                            <div className="kda-ratio">
                              {calculateKDA(match.kills, match.deaths, match.assists).toFixed(2)}
                            </div>
                          </div>
                        )}
                      </td>
                      <td className="text-secondary">
                        {isStub ? '-' : `${match.gold_per_min || 0} / ${match.xp_per_min || 0}`}
                      </td>
                      <td className="text-secondary">
                        {isStub ? '-' : formatDuration(match.duration)}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>

            {totalPages > 1 && (
              <div className="pagination">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="btn-secondary"
                >
                  Previous
                </button>
                <span className="pagination-info">
                  Page {page} of {totalPages}
                </span>
                <button
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                  className="btn-secondary"
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}

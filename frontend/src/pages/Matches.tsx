import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { matchesAPI, heroesAPI } from '../services/api'
import {
  formatKDA,
  formatDuration,
  formatDate,
  getGameModeName,
  getLobbyTypeName,
  calculateKDA,
} from '../utils/formatters'
import './Matches.css'

type SortField = 'date' | 'result' | 'hero' | 'mode' | 'kda' | 'gpm' | 'duration'
type SortDirection = 'asc' | 'desc'

export default function Matches() {
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(50)
  const [showStubs, setShowStubs] = useState(false)
  const [lobbyTypeFilter, setLobbyTypeFilter] = useState<string>('all')
  const [sortField, setSortField] = useState<SortField>('date')
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc')
  const [filters, setFilters] = useState({
    hero_id: undefined as number | undefined,
    game_mode: undefined as number | undefined,
  })

  const { data, isLoading } = useQuery({
    queryKey: ['matches', page, pageSize, filters, showStubs, lobbyTypeFilter],
    queryFn: async () => {
      const response = await matchesAPI.getMatches({
        page,
        page_size: pageSize === -1 ? 10000 : pageSize, // Use large number for "All"
        include_stubs: showStubs,
        lobby_type: lobbyTypeFilter === 'all' ? undefined : parseInt(lobbyTypeFilter),
        ...filters,
      })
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

  const totalPages = data ? Math.ceil(data.total / data.page_size) : 0

  // Generate page numbers to display
  const getPageNumbers = () => {
    const pages: (number | string)[] = []
    const maxVisible = 9 // Maximum page numbers to show

    if (totalPages <= maxVisible) {
      // Show all pages if total is less than max
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i)
      }
    } else {
      // Always show first page
      pages.push(1)

      if (page > 3) {
        pages.push('...')
      }

      // Show pages around current page
      const start = Math.max(2, page - 1)
      const end = Math.min(totalPages - 1, page + 1)

      for (let i = start; i <= end; i++) {
        pages.push(i)
      }

      if (page < totalPages - 2) {
        pages.push('...')
      }

      // Always show last page
      pages.push(totalPages)
    }

    return pages
  }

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
  const sortedMatches = data?.matches ? [...data.matches].sort((a: any, b: any) => {
    let compareValue = 0
    const isStubA = a.has_details === null || a.has_details === false
    const isStubB = b.has_details === null || b.has_details === false

    // Always put stubs at the end if sorting by fields that require details
    if (isStubA && !isStubB && sortField !== 'date') return 1
    if (!isStubA && isStubB && sortField !== 'date') return -1

    switch (sortField) {
      case 'date':
        compareValue = new Date(a.start_time || 0).getTime() - new Date(b.start_time || 0).getTime()
        break
      case 'result':
        if (isStubA || isStubB) break
        const wonA = a.radiant_team === a.radiant_win ? 1 : 0
        const wonB = b.radiant_team === b.radiant_win ? 1 : 0
        compareValue = wonA - wonB
        break
      case 'hero':
        if (isStubA || isStubB) break
        compareValue = (a.hero_id || 0) - (b.hero_id || 0)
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
  }) : []

  return (
    <div className="matches-page">
      <div className="page-header">
        <div>
          <h1>Match History</h1>
          <p className="text-secondary">
            {data?.total || 0} total matches
          </p>
        </div>
        <div className="header-actions">
          <div className="filter-group">
            <label htmlFor="page-size-filter">Per Page:</label>
            <select
              id="page-size-filter"
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value))
                setPage(1)
              }}
              className="filter-select"
            >
              <option value="25">25</option>
              <option value="50">50</option>
              <option value="100">100</option>
              <option value="200">200</option>
              <option value="-1">All</option>
            </select>
          </div>
          <div className="filter-group">
            <label htmlFor="lobby-type-filter">Lobby Type:</label>
            <select
              id="lobby-type-filter"
              value={lobbyTypeFilter}
              onChange={(e) => {
                setLobbyTypeFilter(e.target.value)
                setPage(1)
              }}
              className="filter-select"
            >
              <option value="all">All Types</option>
              <option value="0">Normal</option>
              <option value="1">Practice</option>
              <option value="2">Tournament</option>
              <option value="4">Co-op Bots</option>
              <option value="6">Solo Queue</option>
              <option value="7">Ranked</option>
              <option value="8">Solo Mid 1v1</option>
            </select>
          </div>
          <label className="filter-toggle">
            <input
              type="checkbox"
              checked={showStubs}
              onChange={(e) => {
                setShowStubs(e.target.checked)
                setPage(1)
              }}
            />
            <span>Show stubs</span>
          </label>
        </div>
      </div>

      {isLoading ? (
        <div className="loading-screen">
          <div className="spinner"></div>
        </div>
      ) : (
        <>
          {totalPages > 1 && pageSize !== -1 && (
            <div className="pagination">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="btn-secondary"
              >
                Previous
              </button>
              <div className="pagination-pages">
                {getPageNumbers().map((pageNum, index) => (
                  pageNum === '...' ? (
                    <span key={`ellipsis-${index}`} className="pagination-ellipsis">
                      ...
                    </span>
                  ) : (
                    <button
                      key={pageNum}
                      onClick={() => setPage(pageNum as number)}
                      className={`pagination-page ${page === pageNum ? 'active' : ''}`}
                    >
                      {pageNum}
                    </button>
                  )
                ))}
              </div>
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="btn-secondary"
              >
                Next
              </button>
            </div>
          )}

          <div className="card matches-table">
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
                  <th onClick={() => handleSort('hero')} className="sortable">
                    Hero{getSortIcon('hero')}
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
                      <td>{getHeroName(match.hero_id)}</td>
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
                              {calculateKDA(match.kills, match.deaths, match.assists).toFixed(
                                2
                              )}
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
          </div>

          {totalPages > 1 && pageSize !== -1 && (
            <div className="pagination">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="btn-secondary"
              >
                Previous
              </button>
              <div className="pagination-pages">
                {getPageNumbers().map((pageNum, index) => (
                  pageNum === '...' ? (
                    <span key={`ellipsis-${index}`} className="pagination-ellipsis">
                      ...
                    </span>
                  ) : (
                    <button
                      key={pageNum}
                      onClick={() => setPage(pageNum as number)}
                      className={`pagination-page ${page === pageNum ? 'active' : ''}`}
                    >
                      {pageNum}
                    </button>
                  )
                ))}
              </div>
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
  )
}

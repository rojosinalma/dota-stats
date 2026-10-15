import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { statsAPI, heroesAPI } from '../services/api'
import { formatPercentage } from '../utils/formatters'
import './HeroStats.css'

interface Hero {
  id: number
  name: string
  localized_name: string
  primary_attr: string
  attack_type: string
  roles: string[]
  img: string
  icon: string
}

interface HeroStat {
  hero_id: number
  games_played: number
  wins: number
  losses: number
  win_rate: number
  avg_kills: number
  avg_deaths: number
  avg_assists: number
  avg_kda: number
  avg_gpm: number
  avg_xpm: number
  total_hero_damage: number
  total_tower_damage: number
}

type SortField = 'hero' | 'games' | 'winRate' | 'kda' | 'gpm' | 'heroDamage' | 'towerDamage'
type SortDirection = 'asc' | 'desc'

export default function HeroStats() {
  const [sortField, setSortField] = useState<SortField>('games')
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc')

  const { data: allHeroes, isLoading: isLoadingHeroes } = useQuery({
    queryKey: ['heroes'],
    queryFn: async () => {
      const response = await heroesAPI.getHeroes()
      return response.data as Hero[]
    },
  })

  const { data: heroStats, isLoading: isLoadingStats } = useQuery({
    queryKey: ['stats', 'heroes'],
    queryFn: async () => {
      const response = await statsAPI.getHeroStats({ limit: 200 })
      return response.data as HeroStat[]
    },
  })

  const isLoading = isLoadingHeroes || isLoadingStats

  if (isLoading) {
    return (
      <div className="loading-screen">
        <div className="spinner"></div>
      </div>
    )
  }

  // Merge heroes with their stats
  const heroesWithStats = allHeroes?.map((hero) => {
    const stats = heroStats?.find((stat) => stat.hero_id === hero.id)
    return {
      hero,
      stats: stats || null,
    }
  }) || []

  // Handle sort
  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc')
    } else {
      setSortField(field)
      setSortDirection('desc')
    }
  }

  // Sort heroes
  const sortedHeroes = [...heroesWithStats].sort((a, b) => {
    let compareValue = 0

    switch (sortField) {
      case 'hero':
        compareValue = a.hero.localized_name.localeCompare(b.hero.localized_name)
        break
      case 'games':
        compareValue = (a.stats?.games_played || 0) - (b.stats?.games_played || 0)
        break
      case 'winRate':
        compareValue = (a.stats?.win_rate || 0) - (b.stats?.win_rate || 0)
        break
      case 'kda':
        compareValue = (a.stats?.avg_kda || 0) - (b.stats?.avg_kda || 0)
        break
      case 'gpm':
        compareValue = (a.stats?.avg_gpm || 0) - (b.stats?.avg_gpm || 0)
        break
      case 'heroDamage':
        compareValue = (a.stats?.total_hero_damage || 0) - (b.stats?.total_hero_damage || 0)
        break
      case 'towerDamage':
        compareValue = (a.stats?.total_tower_damage || 0) - (b.stats?.total_tower_damage || 0)
        break
    }

    return sortDirection === 'asc' ? compareValue : -compareValue
  })

  const heroesPlayed = heroesWithStats.filter((h) => h.stats).length

  const getSortIcon = (field: SortField) => {
    if (sortField !== field) return ' ↕'
    return sortDirection === 'asc' ? ' ↑' : ' ↓'
  }

  return (
    <div className="hero-stats-page">
      <div className="page-header">
        <div>
          <h1>Hero Statistics</h1>
          <p className="text-secondary">
            {heroesPlayed} of {heroesWithStats.length} heroes played
          </p>
        </div>
      </div>

      <div className="card">
        <table>
          <thead>
            <tr>
              <th onClick={() => handleSort('hero')} className="sortable">
                Hero{getSortIcon('hero')}
              </th>
              <th onClick={() => handleSort('games')} className="sortable">
                Games{getSortIcon('games')}
              </th>
              <th onClick={() => handleSort('winRate')} className="sortable">
                Win Rate{getSortIcon('winRate')}
              </th>
              <th>W-L</th>
              <th onClick={() => handleSort('kda')} className="sortable">
                Avg KDA{getSortIcon('kda')}
              </th>
              <th>K / D / A</th>
              <th onClick={() => handleSort('gpm')} className="sortable">
                GPM / XPM{getSortIcon('gpm')}
              </th>
              <th onClick={() => handleSort('heroDamage')} className="sortable">
                Hero Damage{getSortIcon('heroDamage')}
              </th>
              <th onClick={() => handleSort('towerDamage')} className="sortable">
                Tower Damage{getSortIcon('towerDamage')}
              </th>
            </tr>
          </thead>
          <tbody>
            {sortedHeroes.map(({ hero, stats }) => (
              <tr key={hero.id} className={!stats ? 'hero-not-played' : ''}>
                <td className="hero-name-cell">
                  {stats ? (
                    <Link to={`/heroes/${hero.id}`} className="hero-link">
                      {hero.localized_name}
                    </Link>
                  ) : (
                    hero.localized_name
                  )}
                </td>
                <td>{stats?.games_played || 0}</td>
                <td>
                  {stats ? (
                    <span className={stats.win_rate >= 50 ? 'text-success' : 'text-danger'}>
                      {formatPercentage(stats.win_rate)}
                    </span>
                  ) : (
                    <span className="text-secondary">-</span>
                  )}
                </td>
                <td className="text-secondary">
                  {stats ? `${stats.wins} - ${stats.losses}` : '-'}
                </td>
                <td className={stats ? 'kda-highlight' : 'text-secondary'}>
                  {stats ? stats.avg_kda.toFixed(2) : '-'}
                </td>
                <td className="text-secondary">
                  {stats
                    ? `${stats.avg_kills.toFixed(1)} / ${stats.avg_deaths.toFixed(1)} / ${stats.avg_assists.toFixed(1)}`
                    : '-'}
                </td>
                <td className="text-secondary">
                  {stats
                    ? `${stats.avg_gpm?.toFixed(0) || 0} / ${stats.avg_xpm?.toFixed(0) || 0}`
                    : '-'}
                </td>
                <td className="text-secondary">
                  {stats ? (stats.total_hero_damage || 0).toLocaleString() : '-'}
                </td>
                <td className="text-secondary">
                  {stats ? (stats.total_tower_damage || 0).toLocaleString() : '-'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

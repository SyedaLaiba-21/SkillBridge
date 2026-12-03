import { useState } from 'react'
import { Search, BookOpen, UserRound, ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import QueryState from '../components/QueryState'
import api from '../services/api'
import useApi from '../utils/useApi'
import useDebounce from '../utils/useDebounce'
import useDocumentTitle from '../utils/useDocumentTitle'

const categories = ['All', 'Development', 'Design', 'Technology', 'Business', 'Personal Development']

export default function Explore() {
  useDocumentTitle('Explore skills')
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')
  const debounced = useDebounce(search)

  const { data, loading, error, reload } = useApi(
    () => api.get('/explore/skills', { params: { search: debounced || undefined, category } }),
    [debounced, category]
  )
  const skills = data?.skills || []

  return (
    <main className="listing-page">
      <section className="listing-heading">
        <span className="eyebrow">Discover and learn</span>
        <h1>Explore Skills</h1>
        <p>Discover new skills, share your knowledge and learn from others.</p>
      </section>

      <div className="listing-search">
        <Search size={20} aria-hidden="true" />
        <input type="search" placeholder="Search skills, topics or mentors..." aria-label="Search skills"
          value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>

      <div className="category-filters" role="group" aria-label="Filter by category">
        {categories.map((item) => (
          <button key={item} type="button" aria-pressed={category === item}
            className={`chip ${category === item ? 'active' : ''}`} onClick={() => setCategory(item)}>
            {item}
          </button>
        ))}
      </div>

      <section className="listing-results">
        <div className="results-heading">
          <h2>Available Skills</h2>
          <span>{data ? `${data.total} ${data.total === 1 ? 'skill' : 'skills'} found` : ''}</span>
        </div>

        <QueryState loading={loading} error={error} onRetry={reload}>
          <div className="listing-grid">
            {skills.map((skill) => (
              <article className="listing-card" key={skill.id}>
                <div className="listing-card-icon"><BookOpen size={25} /></div>
                <span className="badge">{skill.category}</span>
                <h3>{skill.name}</h3>
                <p>{skill.description}</p>
                <div className="listing-meta">
                  <span><UserRound size={16} /> {skill.mentorName}</span>
                  <span>{skill.level}</span>
                </div>
                <Link to={`/mentors?search=${encodeURIComponent(skill.mentorName)}`} className="listing-link">
                  Find a Mentor <ArrowRight size={17} />
                </Link>
              </article>
            ))}
          </div>

          {skills.length === 0 && (
            <div className="empty-state">
              <BookOpen size={35} />
              <h3>No skills found</h3>
              <p>Try another search term or category.</p>
              <button type="button" className="btn btn-secondary" onClick={() => { setSearch(''); setCategory('All') }}>
                Clear filters
              </button>
            </div>
          )}
        </QueryState>
      </section>
    </main>
  )
}

import { useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import { COMPANIES, EXPOSURE_LABEL } from '../data'
import { useTitle } from '../lib/text'

/** A company, addressable — the same roll-up the modal shows, at a URL you can
 *  share or cite. Derived entirely at build time: no request, no database, just
 *  a lookup in an array already in the bundle.
 *
 *  What this is NOT: a company profile. It shows this company's exposure across
 *  the registry — nothing about its financials, shareholding or price. The
 *  footnote says so, because a page that looks like a profile invites the
 *  assumption. */
export default function Company() {
  const { slug } = useParams()
  const company = COMPANIES.find((c) => c.slug === slug)
  useTitle(company ? `${company.name} — Industry BOM Registry` : 'Company not found')

  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [slug])

  if (!company) {
    return (
      <>
        <div className="masthead">
          <div className="eyebrow">Company</div>
          <h1>
            Company <span>not in the registry</span>
          </h1>
          <div className="subtitle">
            No company maps to “{slug}”. A company page exists only while at least one entry maps it — if the entry
            that carried it was renamed or removed, the page goes with it.
          </div>
          <div className="scope-bar">
            <Link className="chip chip--btn" to="/companies">
              ← All companies
            </Link>
            <Link className="chip chip--btn" to="/search">
              Search the registry
            </Link>
          </div>
        </div>
      </>
    )
  }

  return (
    <>
      <div className="masthead">
        <div className="eyebrow">
          <Link to="/companies">Companies</Link> · exposure across the registry
        </div>
        <h1>
          {company.name}
          {company.ticker ? <span> {company.ticker}</span> : null}
        </h1>
        <div className="scope-bar">
          <span className="chip chip--gold">
            {company.industriesCount} {company.industriesCount === 1 ? 'industry' : 'industries'}
          </span>
          <span className="chip">{company.directCount} direct</span>
          <span className="chip">{company.nodesCount} node mappings</span>
          <Link className="chip chip--btn" to="/companies">
            ← All companies
          </Link>
        </div>
      </div>

      {company.industries.map((ind) => (
        <section className="block" key={ind.slug}>
          <div className="co-block__head">
            <Link to={`/industry/${ind.slug}`}>{ind.title}</Link>
            <small>{ind.sector}</small>
          </div>
          {ind.positions.map((p) => (
            <div className="map-panel__row" key={p.exposure}>
              <span>{EXPOSURE_LABEL[p.exposure]}</span>
              <span>{p.nodes.join(' · ')}</span>
            </div>
          ))}
        </section>
      ))}

      <p className="footnote">
        This is not a company profile. It shows where {company.name} appears in the registry’s value chains — the
        industries that map it, the segments it sits on and how directly. Nothing here is a view on the company’s
        financials, valuation or prospects; the entry pages carry the industry-level evidence, and each figure there
        keeps its own source and date.
      </p>
    </>
  )
}

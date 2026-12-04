import { Link } from 'react-router'
import { buttonClass } from '@socialkit/ui'

// Shown in place of the library when there are no clients yet (first visit).
export function Welcome() {
  return (
    <div className="welcome">
      <div className="welcome__intro">
        <h1 className="welcome__title">Your research desk is ready</h1>
        <p className="welcome__text">
          Save posts, articles and creatives for each client, with a note on why they matter. Three steps to get started:
        </p>
      </div>
      <ol className="steps">
        <li className="step">
          <span className="step__num">1</span>
          <div className="step__body">
            <p className="step__title">Add your first client</p>
            <p className="step__text">Every reference belongs to a client.</p>
          </div>
          <Link to="/clients?add=1" className={buttonClass('primary', 'sm')}>
            Add client
          </Link>
        </li>
        <li className="step">
          <span className="step__num">2</span>
          <div className="step__body">
            <p className="step__title">Install the Chrome extension</p>
            <p className="step__text">Save any page from the toolbar while you browse.</p>
          </div>
          <a
            href="https://github.com/abhishek-social-team/socialkit#readme"
            target="_blank"
            rel="noopener noreferrer"
            className={buttonClass('secondary', 'sm')}
          >
            How to install
          </a>
        </li>
        <li className="step">
          <span className="step__num">3</span>
          <div className="step__body">
            <p className="step__title">Save your first reference</p>
            <p className="step__text">From the extension, or add one by hand.</p>
          </div>
          <Link to="/new" className={buttonClass('secondary', 'sm')}>
            New reference
          </Link>
        </li>
      </ol>
    </div>
  )
}

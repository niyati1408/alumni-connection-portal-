import { Link } from 'react-router-dom'

export default function Footer() {
  return (
    <footer className="border-t border-border/80 bg-surface-alt/70 text-text transition-colors">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-5">
          {/* Brand Col */}
          <div className="lg:col-span-2">
            <Link to="/" className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-white font-serif font-bold text-base shadow-xs">
                A
              </div>
              <div className="flex flex-col">
                <span className="text-base font-bold tracking-tight text-primary font-serif leading-none">
                  ALUMORA
                </span>
                <span className="text-[9px] font-semibold tracking-wider uppercase text-text-subtle mt-0.5">
                  Gujarat Vidyapith Alumni Network
                </span>
              </div>
            </Link>
            <p className="mt-4 max-w-sm text-xs sm:text-sm text-text-muted leading-relaxed">
              Where the Gujarat Vidyapith journey continues. Connecting students, alumni, and mentors across generations to foster career growth, academic excellence, and enduring community bonds.
            </p>
            <div className="mt-4 flex items-center gap-3 text-xs text-text-subtle">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-surface px-2.5 py-1 border border-border-subtle">
                <span className="h-1.5 w-1.5 rounded-full bg-success"></span>
                <span>Active Vidyapith Network</span>
              </span>
            </div>
          </div>

          {/* Discover Links */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-text font-sans">
              Discover &amp; Connect
            </h3>
            <ul className="mt-3.5 flex flex-col gap-2 text-xs sm:text-sm text-text-muted">
              <li>
                <Link to="/alumni" className="hover:text-primary transition-colors">
                  Alumni Directory
                </Link>
              </li>
              <li>
                <Link to="/mentorship" className="hover:text-primary transition-colors">
                  Mentorship Hub
                </Link>
              </li>
              <li>
                <Link to="/events" className="hover:text-primary transition-colors">
                  Campus &amp; Alumni Events
                </Link>
              </li>
              <li>
                <Link to="/community/discussions" className="hover:text-primary transition-colors">
                  Community Discussions
                </Link>
              </li>
              <li>
                <Link to="/opportunities" className="hover:text-primary transition-colors">
                  Career Opportunities
                </Link>
              </li>
            </ul>
          </div>

          {/* Community Links */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-text font-sans">
              Community
            </h3>
            <ul className="mt-3.5 flex flex-col gap-2 text-xs sm:text-sm text-text-muted">
              <li>
                <Link to="/about" className="hover:text-primary transition-colors">
                  About Gujarat Vidyapith
                </Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-primary transition-colors">
                  Join as Student
                </Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-primary transition-colors">
                  Join as Alumni
                </Link>
              </li>
              <li>
                <Link to="/feed" className="hover:text-primary transition-colors">
                  Community Feed
                </Link>
              </li>
            </ul>
          </div>

          {/* Guidelines & Support */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-text font-sans">
              Platform &amp; Legal
            </h3>
            <ul className="mt-3.5 flex flex-col gap-2 text-xs sm:text-sm text-text-muted">
              <li>
                <Link to="/terms" className="hover:text-primary transition-colors">
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link to="/privacy" className="hover:text-primary transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/notifications/preferences" className="hover:text-primary transition-colors">
                  Notification Settings
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Strip */}
        <div className="mt-12 flex flex-col sm:flex-row items-center justify-between border-t border-border/80 pt-6 text-xs text-text-subtle gap-3">
          <p>© {new Date().getFullYear()} Alumora — Gujarat Vidyapith Alumni Platform. Built with pride for our community.</p>
          <div className="flex items-center gap-4">
            <span className="italic">"Connect. Grow. Give Back."</span>
          </div>
        </div>
      </div>
    </footer>
  )
}

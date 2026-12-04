import { useId, useState } from 'react'

const SUGGESTED_SKILLS = [
  'Software Engineering',
  'Data Science',
  'Artificial Intelligence',
  'Web Development',
  'Product Management',
  'UI/UX Design',
  'Social Work',
  'Education & Pedagogy',
  'Rural Development',
  'Gujarati Literature',
  'Gandhian Studies',
  'Journalism',
  'Project Management',
  'Digital Marketing',
  'Public Policy',
  'Research & Analysis',
]

export default function SkillsInput({
  label = 'Skills & Expertise',
  skills = [],
  onChange,
  showSuggestions = true,
  maxSkills = 20,
}) {
  const id = useId()
  const [draft, setDraft] = useState('')

  const addSkill = (skillToAdd) => {
    const value = (skillToAdd || draft).trim()
    if (!value) return
    if (skills.length >= maxSkills) return
    if (skills.some((s) => s.toLowerCase() === value.toLowerCase())) {
      setDraft('')
      return
    }
    onChange([...skills, value])
    setDraft('')
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault()
      addSkill()
    } else if (e.key === 'Backspace' && draft === '' && skills.length > 0) {
      onChange(skills.slice(0, -1))
    }
  }

  const removeSkill = (skill) => {
    onChange(skills.filter((s) => s !== skill))
  }

  const availableSuggestions = SUGGESTED_SKILLS.filter(
    (s) => !skills.some((existing) => existing.toLowerCase() === s.toLowerCase())
  ).slice(0, 5)

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <label htmlFor={id} className="text-xs font-semibold uppercase tracking-wider text-text-muted">
          {label}
        </label>
        <span className="text-[11px] text-text-subtle">
          {skills.length}/{maxSkills}
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-2 rounded-lg border border-border/80 bg-surface p-2.5 transition-all focus-within:border-primary focus-within:outline-2 focus-within:outline-primary">
        {skills.map((skill) => (
          <span
            key={skill}
            className="flex items-center gap-1.5 rounded-md bg-surface-alt px-2.5 py-1 text-xs font-medium text-text border border-border-subtle"
          >
            <span>{skill}</span>
            <button
              type="button"
              onClick={() => removeSkill(skill)}
              aria-label={`Remove ${skill}`}
              className="text-text-muted hover:text-error transition-colors text-xs font-bold leading-none p-0.5"
            >
              ×
            </button>
          </span>
        ))}
        {skills.length < maxSkills && (
          <input
            id={id}
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={handleKeyDown}
            onBlur={() => addSkill()}
            placeholder={skills.length === 0 ? 'Type a skill (e.g. Python, Rural Development) and press Enter' : 'Add another...'}
            className="min-w-[10rem] flex-1 border-0 bg-transparent px-1.5 py-0.5 text-sm text-text outline-none placeholder:text-text-subtle/60"
          />
        )}
      </div>

      {showSuggestions && availableSuggestions.length > 0 && skills.length < maxSkills && (
        <div className="flex flex-wrap items-center gap-1.5 pt-1">
          <span className="text-[11px] font-medium text-text-muted">Suggestions:</span>
          {availableSuggestions.map((suggestion) => (
            <button
              key={suggestion}
              type="button"
              onClick={() => addSkill(suggestion)}
              className="rounded-full bg-surface-alt/70 px-2 py-0.5 text-[11px] text-text-muted hover:bg-surface-hover hover:text-primary transition-colors border border-border-subtle"
            >
              + {suggestion}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

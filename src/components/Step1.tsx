/**
 * Step 1: Platform & Messaging Intent Selection
 * Users select where they're posting and what the post should do
 */

import { type Platform, type CategoryId } from '../types'
import { categories } from '../data'
import { Icon } from './Icon'

interface Step1Props {
  selectedPlatforms: Platform[]
  selectedCategory: CategoryId | null
  onPlatformChange: (platform: Platform) => void
  onCategoryChange: (category: CategoryId) => void
  onNext: () => void
}

export function Step1({
  selectedPlatforms,
  selectedCategory,
  onPlatformChange,
  onCategoryChange,
  onNext,
}: Step1Props) {
  const platforms: Platform[] = ["LinkedIn", "Instagram", "Facebook", "X"]
  const isComplete = selectedPlatforms.length > 0 && selectedCategory !== null

  return (
    <div className="flow-page">
      <div className="page-heading">
        <p>01</p>
        <h1>Where are you posting?</h1>
        <span>Select the platforms where this post will appear. Your template options will adjust based on each platform's requirements.</span>
      </div>

      <div className="setup-block">
        <div className="block-heading">
          <span>Platforms</span>
          <div>
            <h2>Select platforms</h2>
            <p>Multi-select to generate assets for all channels</p>
          </div>
        </div>
        <div className="platform-grid">
          {platforms.map((platform) => (
            <button
              key={platform}
              className={selectedPlatforms.includes(platform) ? "selected" : ""}
              onClick={() => onPlatformChange(platform)}
            >
              <div className="selection-box">
                {selectedPlatforms.includes(platform) && <i />}
              </div>
              <strong>{platform}</strong>
              <small>
                {platform === "LinkedIn" && "Professional network"}
                {platform === "Instagram" && "Visual storytelling"}
                {platform === "Facebook" && "Community focus"}
                {platform === "X" && "Real-time conversations"}
              </small>
            </button>
          ))}
        </div>
      </div>

      <div className="setup-block">
        <div className="block-heading">
          <span>02</span>
          <div>
            <h2>What do you need this post to do?</h2>
            <p>This filters the approved template library</p>
          </div>
        </div>
        <div className="category-grid">
          {categories.map((category) => (
            <button
              key={category.id}
              className={selectedCategory === category.id ? "selected" : ""}
              onClick={() => onCategoryChange(category.id)}
            >
              <div className="radio">{selectedCategory === category.id && <i />}</div>
              <strong>{category.title}</strong>
              <small>{category.description}</small>
            </button>
          ))}
        </div>
      </div>

      <div className="page-footer">
        <p>💚 Keeping every post on-brand and consistent</p>
        <button
          className="primary-button"
          disabled={!isComplete}
          onClick={onNext}
        >
          Continue to templates <Icon name="arrow" size={16} />
        </button>
      </div>
    </div>
  )
}

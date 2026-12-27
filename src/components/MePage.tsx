import {
  Check,
  Eye,
  Image as ImageIcon,
  Palette,
  Scissors,
  Settings,
  Shirt,
  Shuffle,
  Sparkles,
} from 'lucide-react';
import React, {useEffect, useState} from 'react';
import type {CompanionId, ShopState} from '../lib/companions';
import type {TranslationDict, UserPreferences} from '../lib/i18n';
import {
  DEFAULT_PIXEL_AVATAR,
  PIXEL_ACCESSORY_COLORS,
  PIXEL_ACCESSORY_STYLES,
  PIXEL_BG_COLORS,
  PIXEL_BG_PATTERNS,
  PIXEL_EYE_COLORS,
  PIXEL_EYE_STYLES,
  PIXEL_GENDERS,
  PIXEL_HAIR_COLORS,
  PIXEL_HAIR_STYLES,
  PIXEL_OUTFIT_COLORS,
  PIXEL_OUTFIT_STYLES,
  PIXEL_SKIN_COLORS,
  randomPixelAvatar,
  type PixelAvatarConfig,
} from '../lib/pixelAvatar';
import {CompanionPixel} from './CompanionPixel';
import {CompanionShop} from './CompanionShop';
import {PixelAvatar} from './PixelAvatar';

type DesignerTab = 'skin' | 'eyes' | 'hair' | 'outfit' | 'accessory' | 'bg';

interface MePageProps {
  preferences: UserPreferences;
  t: TranslationDict;
  shop: ShopState;
  shopBalance: number;
  onBuyCompanion: (id: CompanionId, price: number) => void;
  onEquipCompanion: (id: CompanionId | undefined) => void;
  onSavePreferences: (next: UserPreferences) => void;
  onOpenSettings: () => void;
}

export const MePage: React.FC<MePageProps> = ({
  preferences,
  t,
  shop,
  shopBalance,
  onBuyCompanion,
  onEquipCompanion,
  onSavePreferences,
  onOpenSettings,
}) => {
  const [activeTab, setActiveTab] = useState<DesignerTab>('skin');
  const [displayName, setDisplayName] = useState(preferences.displayName ?? '');
  const [avatar, setAvatar] = useState<PixelAvatarConfig>(
    preferences.pixelAvatar ?? DEFAULT_PIXEL_AVATAR,
  );
  const [savedBanner, setSavedBanner] = useState(false);

  useEffect(() => {
    setDisplayName(preferences.displayName ?? '');
    if (preferences.pixelAvatar) {
      setAvatar(preferences.pixelAvatar);
    }
  }, [preferences.displayName, preferences.pixelAvatar]);

  const updateAvatar = (patch: Partial<PixelAvatarConfig>) => {
    setAvatar((prev) => ({...prev, ...patch}));
    if (savedBanner) setSavedBanner(false);
  };

  const handleRandom = () => {
    setAvatar(randomPixelAvatar(avatar.gender));
    if (savedBanner) setSavedBanner(false);
  };

  const handleSave = () => {
    const cleanName = displayName.trim().slice(0, 60);
    onSavePreferences({
      ...preferences,
      displayName: cleanName,
      bgColor: avatar.bgColor,
      pixelAvatar: avatar,
    });
    setDisplayName(cleanName);
    setSavedBanner(true);
    window.setTimeout(() => setSavedBanner(false), 2600);
  };

  const tabs: Array<{
    id: DesignerTab;
    label: string;
    icon: React.FC<{size?: number; className?: string}>;
  }> = [
    {id: 'skin', label: t.designerTabs.skin, icon: Palette},
    {id: 'eyes', label: t.designerTabs.eyes, icon: Eye},
    {id: 'hair', label: t.designerTabs.hair, icon: Scissors},
    {id: 'outfit', label: t.designerTabs.outfit, icon: Shirt},
    {id: 'accessory', label: t.designerTabs.accessory, icon: Sparkles},
    {id: 'bg', label: t.designerTabs.bg, icon: ImageIcon},
  ];

  const renderSwatches = (
    colors: string[],
    selected: string,
    onPick: (color: string) => void,
    large = false,
  ) => (
    <div className={`swatch-row${large ? ' is-large' : ''}`}>
      {colors.map((color) => {
        const active = selected.toLowerCase() === color.toLowerCase();
        return (
          <button
            key={color}
            type="button"
            className={`color-swatch${large ? ' is-lg' : ''}${active ? ' is-selected' : ''}`}
            style={{background: color}}
            aria-label={color}
            aria-pressed={active}
            onClick={() => onPick(color)}
          />
        );
      })}
    </div>
  );

  return (
    <section className="settings-page" aria-labelledby="me-page-title">
      <div className="me-topbar">
        <h2 id="me-page-title" className="settings-heading">
          {t.navMe}
        </h2>
        <button
          type="button"
          className="me-settings-btn"
          onClick={onOpenSettings}
          aria-label={t.settingsTitle}
          title={t.settingsTitle}
        >
          <Settings size={20} aria-hidden="true" />
        </button>
      </div>

      {/* Live Preview Stage + Name + Random & Save */}
      <section className="card me-profile-card">
        <div className="designer-head">
          <h3 className="designer-title">{t.designCharTitle}</h3>
          <div className="designer-gender-toggle" role="group">
            {PIXEL_GENDERS.map((g) => {
              const active = avatar.gender === g;
              return (
                <button
                  key={g}
                  type="button"
                  className={active ? 'on' : undefined}
                  aria-pressed={active}
                  onClick={() => updateAvatar({gender: g})}
                >
                  {t.genders[g]}
                </button>
              );
            })}
          </div>
        </div>

        <div
          className="designer-stage"
          style={{background: avatar.bgColor}}
          aria-live="polite"
        >
          <div className={`designer-stage-pair${shop.active ? ' has-companion' : ''}`}>
            <PixelAvatar config={avatar} size={shop.active ? 156 : 184} mode="full" showBg />
            {shop.active && (
              <div className="designer-companion-slot" title={t.companionNames[shop.active]}>
                <CompanionPixel id={shop.active} size={82} />
              </div>
            )}
          </div>
        </div>

        <div className="designer-actions-row">
          <button
            type="button"
            className="designer-rand-btn"
            onClick={handleRandom}
          >
            <Shuffle size={16} aria-hidden="true" />
            <span>{t.randomizeBtn}</span>
          </button>
          <button
            type="button"
            className="on settings-save-btn"
            onClick={handleSave}
          >
            <Check size={17} aria-hidden="true" />
            <span>{savedBanner ? t.saved : t.save}</span>
          </button>
        </div>

        {savedBanner && <div className="note">{t.profileSaved}</div>}

        <div className="me-name-field">
          <label htmlFor="me-display-name" className="settings-label">
            {t.displayNameLabel}
          </label>
          <input
            id="me-display-name"
            type="text"
            maxLength={60}
            value={displayName}
            placeholder={t.displayNamePlaceholder}
            onChange={(e) => setDisplayName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleSave();
            }}
          />
        </div>
      </section>

      {/* Tabbed Customization Controls */}
      <section className="card designer-panel">
        <div className="designer-tabs" role="tablist">
          {tabs.map((tabItem) => {
            const Icon = tabItem.icon;
            const active = activeTab === tabItem.id;
            return (
              <button
                key={tabItem.id}
                type="button"
                role="tab"
                aria-selected={active}
                className={`designer-tab-btn${active ? ' is-active' : ''}`}
                onClick={() => setActiveTab(tabItem.id)}
              >
                <Icon size={18} aria-hidden="true" />
                <span>{tabItem.label}</span>
              </button>
            );
          })}
        </div>

        <div className="designer-tab-body">
          {activeTab === 'skin' && (
            <div className="settings-block">
              <div className="settings-label">{t.designerTabs.skin}</div>
              {renderSwatches(
                PIXEL_SKIN_COLORS,
                avatar.skin,
                (skin) => updateAvatar({skin}),
                true,
              )}
            </div>
          )}

          {activeTab === 'eyes' && (
            <>
              <div className="designer-parts-grid">
                {PIXEL_EYE_STYLES.map((style) => {
                  const active = avatar.eyeStyle === style;
                  return (
                    <button
                      key={style}
                      type="button"
                      className={`designer-part-tile${active ? ' on' : ''}`}
                      aria-pressed={active}
                      onClick={() => updateAvatar({eyeStyle: style})}
                    >
                      <div className="designer-part-thumb">
                        <PixelAvatar
                          config={{...avatar, eyeStyle: style}}
                          size={58}
                          mode="avatar"
                          showBg
                        />
                      </div>
                      <span className="avatar-tile-label">
                        {t.eyeStyles[style]}
                      </span>
                    </button>
                  );
                })}
              </div>
              <div className="settings-block">
                <div className="settings-label">{t.colorLabel}</div>
                {renderSwatches(PIXEL_EYE_COLORS, avatar.eyeColor, (eyeColor) =>
                  updateAvatar({eyeColor}),
                )}
              </div>
            </>
          )}

          {activeTab === 'hair' && (
            <>
              <div className="designer-parts-grid">
                {PIXEL_HAIR_STYLES.map((style) => {
                  const active = avatar.hairStyle === style;
                  return (
                    <button
                      key={style}
                      type="button"
                      className={`designer-part-tile${active ? ' on' : ''}`}
                      aria-pressed={active}
                      onClick={() => updateAvatar({hairStyle: style})}
                    >
                      <div className="designer-part-thumb">
                        <PixelAvatar
                          config={{...avatar, hairStyle: style}}
                          size={58}
                          mode="avatar"
                          showBg
                        />
                      </div>
                      <span className="avatar-tile-label">
                        {t.hairStyles[style]}
                      </span>
                    </button>
                  );
                })}
              </div>
              <div className="settings-block">
                <div className="settings-label">{t.colorLabel}</div>
                {renderSwatches(
                  PIXEL_HAIR_COLORS,
                  avatar.hairColor,
                  (hairColor) => updateAvatar({hairColor}),
                )}
              </div>
            </>
          )}

          {activeTab === 'outfit' && (
            <>
              <div className="designer-parts-grid">
                {PIXEL_OUTFIT_STYLES.map((style) => {
                  const active = avatar.outfitStyle === style;
                  return (
                    <button
                      key={style}
                      type="button"
                      className={`designer-part-tile${active ? ' on' : ''}`}
                      aria-pressed={active}
                      onClick={() => updateAvatar({outfitStyle: style})}
                    >
                      <div className="designer-part-thumb">
                        <PixelAvatar
                          config={{...avatar, outfitStyle: style}}
                          size={56}
                          mode="full"
                          showBg
                        />
                      </div>
                      <span className="avatar-tile-label">
                        {t.outfitStyles[style]}
                      </span>
                    </button>
                  );
                })}
              </div>
              <div className="settings-block">
                <div className="settings-label">{t.colorLabel}</div>
                {renderSwatches(
                  PIXEL_OUTFIT_COLORS,
                  avatar.outfitColor,
                  (outfitColor) => updateAvatar({outfitColor}),
                )}
              </div>
            </>
          )}

          {activeTab === 'accessory' && (
            <>
              <div className="designer-parts-grid">
                {PIXEL_ACCESSORY_STYLES.map((style) => {
                  const active = avatar.accessory === style;
                  return (
                    <button
                      key={style}
                      type="button"
                      className={`designer-part-tile${active ? ' on' : ''}`}
                      aria-pressed={active}
                      onClick={() => updateAvatar({accessory: style})}
                    >
                      <div className="designer-part-thumb">
                        <PixelAvatar
                          config={{...avatar, accessory: style}}
                          size={58}
                          mode="avatar"
                          showBg
                        />
                      </div>
                      <span className="avatar-tile-label">
                        {t.pixelAccessories[style]}
                      </span>
                    </button>
                  );
                })}
              </div>
              <div className="settings-block">
                <div className="settings-label">{t.colorLabel}</div>
                {renderSwatches(
                  PIXEL_ACCESSORY_COLORS,
                  avatar.accessoryColor,
                  (accessoryColor) => updateAvatar({accessoryColor}),
                )}
              </div>
            </>
          )}

          {activeTab === 'bg' && (
            <>
              <div className="settings-block" style={{marginTop: 0}}>
                <div className="settings-label">{t.patternLabel}</div>
                <div className="designer-patterns-row">
                  {PIXEL_BG_PATTERNS.map((pat) => {
                    const active = avatar.bgPattern === pat;
                    return (
                      <button
                        key={pat}
                        type="button"
                        className={`designer-pattern-btn${active ? ' on' : ''}`}
                        aria-pressed={active}
                        onClick={() => updateAvatar({bgPattern: pat})}
                      >
                        {t.bgPatterns[pat]}
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className="settings-block">
                <div className="settings-label">{t.colorLabel}</div>
                {renderSwatches(
                  PIXEL_BG_COLORS,
                  avatar.bgColor,
                  (bgColor) => updateAvatar({bgColor}),
                  true,
                )}
              </div>
            </>
          )}
        </div>
      </section>

      {/* Companion Shop ("متجر الأصدقاء") */}
      <CompanionShop
        t={t}
        shop={shop}
        balance={shopBalance}
        onBuyCompanion={onBuyCompanion}
        onEquipCompanion={onEquipCompanion}
      />
    </section>
  );
};

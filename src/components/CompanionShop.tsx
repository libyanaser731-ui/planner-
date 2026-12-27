import {
  Check,
  Crown,
  Lock,
  PawPrint,
  Sparkles,
  X,
} from 'lucide-react';
import React, {useMemo, useState} from 'react';
import {
  COMPANIONS,
  type CompanionCategory,
  type CompanionId,
  type CompanionSpec,
  type ShopState,
} from '../lib/companions';
import type {TranslationDict} from '../lib/i18n';
import {CompanionPixel} from './CompanionPixel';

interface CompanionShopProps {
  t: TranslationDict;
  shop: ShopState;
  balance: number;
  onBuyCompanion: (id: CompanionId, price: number) => void;
  onEquipCompanion: (id: CompanionId | undefined) => void;
}

export const CompanionShop: React.FC<CompanionShopProps> = ({
  t,
  shop,
  balance,
  onBuyCompanion,
  onEquipCompanion,
}) => {
  const [category, setCategory] = useState<CompanionCategory>('animal');
  const [confirmItem, setConfirmItem] = useState<CompanionSpec | null>(null);
  const [notice, setNotice] = useState('');

  const ownedSet = useMemo(() => new Set(shop.owned), [shop.owned]);

  const visibleItems = useMemo(
    () => COMPANIONS.filter((c) => c.category === category),
    [category],
  );

  const cats: Array<{
    id: CompanionCategory;
    label: string;
    icon: React.FC<{size?: number; className?: string}>;
  }> = [
    {id: 'animal', label: t.shopCatAnimals, icon: PawPrint},
    {id: 'horse', label: t.shopCatHorses, icon: Sparkles},
    {id: 'princess', label: t.shopCatPrincesses, icon: Crown},
  ];

  const handleCardClick = (item: CompanionSpec) => {
    setNotice('');
    if (ownedSet.has(item.id)) {
      const next = shop.active === item.id ? undefined : item.id;
      onEquipCompanion(next);
      return;
    }
    setConfirmItem(item);
  };

  const handleConfirmPurchase = () => {
    if (!confirmItem) return;
    if (balance < confirmItem.price) return;
    onBuyCompanion(confirmItem.id, confirmItem.price);
    setNotice(t.shopBoughtMsg(t.companionNames[confirmItem.id]));
    setConfirmItem(null);
    window.setTimeout(() => setNotice(''), 2800);
  };

  const canAffordConfirm = confirmItem ? balance >= confirmItem.price : false;

  return (
    <section className="card companion-shop-card" aria-labelledby="shop-heading">
      <div className="shop-head">
        <div>
          <h3 id="shop-heading" className="shop-title">
            {t.shopTitle}
          </h3>
          <p className="shop-rule-hint">{t.shopRuleHint}</p>
        </div>
        <div className="shop-balance-pill" aria-label={t.shopBalanceLabel}>
          <Sparkles size={16} aria-hidden="true" />
          <strong>{balance}</strong>
          <span>{t.shopPointsWord}</span>
        </div>
      </div>

      {notice && (
        <div className="note shop-notice" role="status">
          {notice}
        </div>
      )}

      {/* Category tabs */}
      <div className="shop-cat-tabs" role="tablist">
        {cats.map((c) => {
          const Icon = c.icon;
          const active = category === c.id;
          return (
            <button
              key={c.id}
              type="button"
              role="tab"
              aria-selected={active}
              className={`shop-cat-btn${active ? ' on' : ''}${c.id === 'princess' ? ' is-legendary' : ''}`}
              onClick={() => setCategory(c.id)}
            >
              <Icon size={15} aria-hidden="true" />
              <span>{c.label}</span>
            </button>
          );
        })}
      </div>

      {/* Companions grid */}
      <div className="shop-grid">
        {visibleItems.map((item) => {
          const owned = ownedSet.has(item.id);
          const equipped = owned && shop.active === item.id;
          const affordable = balance >= item.price;
          return (
            <button
              key={item.id}
              type="button"
              className={[
                'shop-tile',
                `is-${item.rarity}`,
                owned ? 'is-owned' : 'is-locked',
                equipped ? 'is-equipped' : '',
                !owned && affordable ? 'is-affordable' : '',
              ]
                .filter(Boolean)
                .join(' ')}
              onClick={() => handleCardClick(item)}
              aria-pressed={owned ? equipped : undefined}
            >
              {item.rarity === 'legendary' && (
                <span className="shop-rarity-tag">
                  <Crown size={11} aria-hidden="true" />
                  {t.shopRarityLegendary}
                </span>
              )}
              {equipped && (
                <span className="shop-equipped-badge">
                  <Check size={11} aria-hidden="true" />
                  {t.shopEquipped}
                </span>
              )}

              <div
                className="shop-sprite-wrap"
                style={{background: owned ? item.accent : undefined}}
              >
                <CompanionPixel
                  id={item.id}
                  size={64}
                  silhouette={!owned}
                />
                {!owned && (
                  <span className="shop-lock-dot" aria-hidden="true">
                    <Lock size={12} />
                  </span>
                )}
              </div>

              <span className="shop-item-name">
                {t.companionNames[item.id]}
              </span>

              {owned ? (
                <span className="shop-item-state">
                  {equipped ? t.shopRemoveActive : t.shopEquipBtn}
                </span>
              ) : (
                <span className={`shop-price-pill${affordable ? ' can-buy' : ''}`}>
                  <Sparkles size={12} aria-hidden="true" />
                  {item.price}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Purchase confirmation modal */}
      {confirmItem && (
        <div
          className="install-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="shop-confirm-title"
          onClick={() => setConfirmItem(null)}
        >
          <div
            className="habit-modal shop-confirm-card"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="habit-modal-head">
              <h2 id="shop-confirm-title">{t.shopBuyConfirmTitle}</h2>
              <button
                type="button"
                className="habit-modal-close"
                onClick={() => setConfirmItem(null)}
                aria-label={t.close}
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>

            <div className="shop-confirm-preview">
              <div
                className={`shop-confirm-stage is-${confirmItem.rarity}`}
                style={{background: confirmItem.accent}}
              >
                <CompanionPixel id={confirmItem.id} size={92} silhouette />
              </div>
              <strong className="shop-confirm-name">
                {t.companionNames[confirmItem.id]}
              </strong>
              <span className="shop-confirm-price">
                <Sparkles size={14} aria-hidden="true" />
                {confirmItem.price} {t.shopPointsWord}
              </span>
            </div>

            <p className="shop-confirm-desc">
              {canAffordConfirm
                ? t.shopBuyConfirmDesc(
                    confirmItem.price,
                    balance - confirmItem.price,
                  )
                : t.shopNotEnoughPoints(confirmItem.price - balance)}
            </p>

            <div className="habit-modal-actions">
              <div className="habit-modal-right-actions">
                <button
                  type="button"
                  onClick={() => setConfirmItem(null)}
                >
                  {t.deleteAccountCancel}
                </button>
                <button
                  type="button"
                  className="on"
                  disabled={!canAffordConfirm}
                  onClick={handleConfirmPurchase}
                >
                  {t.shopConfirmBuyBtn}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

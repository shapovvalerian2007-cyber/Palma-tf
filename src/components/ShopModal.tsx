import { Car, Check, Crosshair, Dumbbell, HeartPulse, Scissors, Shirt, ShoppingBasket, Utensils, X } from 'lucide-react';
import {
  DEALER_SHOP_CATALOG,
  DealerShopItemId,
  FOOD_SHOP_CATALOG,
  FoodShopItemId,
  GROCERY_SHOP_CATALOG,
  GroceryShopItemId,
  GYM_CATALOG,
  GymItemId,
  HAIR_COLOR_CATALOG,
  HAIRSTYLE_CATALOG,
  HairColorId,
  HairstyleId,
  OUTFIT_CATALOG,
  OutfitId,
  PHARMACY_SHOP_CATALOG,
  PharmacyShopItemId,
  PlayerStatsState,
  PlayerStyleState,
  ShopType,
  WEAPON_SHOP_CATALOG,
  WeaponId,
  WeaponShopItemId,
} from '../game/types';

interface ShopModalProps {
  shopType: ShopType;
  shopName: string;
  cash: number;
  health: number;
  armor: number;
  ammo: Record<WeaponId, number>;
  styleState: PlayerStyleState;
  playerStats?: PlayerStatsState;
  onSelectOutfit: (id: OutfitId) => void;
  onSelectHairstyle: (id: HairstyleId) => void;
  onSelectHairColor: (id: HairColorId) => void;
  onBuyWeaponItem: (id: WeaponShopItemId) => void;
  onBuyFoodItem: (id: FoodShopItemId) => void;
  onBuyPharmacyItem: (id: PharmacyShopItemId) => void;
  onBuyDealerItem: (id: DealerShopItemId) => void;
  onBuyGroceryItem?: (id: GroceryShopItemId) => void;
  onBuyGymItem?: (id: GymItemId) => void;
  onClose: () => void;
}

export function ShopModal({
  shopType,
  shopName,
  cash,
  health,
  armor,
  ammo,
  styleState,
  playerStats,
  onSelectOutfit,
  onSelectHairstyle,
  onSelectHairColor,
  onBuyWeaponItem,
  onBuyFoodItem,
  onBuyPharmacyItem,
  onBuyDealerItem,
  onBuyGroceryItem,
  onBuyGymItem,
  onClose,
}: ShopModalProps) {
  return (
    <div className="fixed inset-0 z-50 bg-black/55 flex items-end sm:items-center justify-center p-2.5 sm:p-5">
      <div className="w-full max-w-lg max-h-[78vh] bg-zinc-900 border border-white/15 rounded-2xl shadow-2xl flex flex-col overflow-hidden">
        <div className="flex items-center justify-between px-4 py-3 border-b border-white/10 shrink-0">
          <div className="flex items-center gap-2.5">
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                shopType === 'clothing'
                  ? 'bg-purple-500/20 text-purple-300'
                  : shopType === 'weapons'
                  ? 'bg-orange-500/20 text-orange-300'
                  : shopType === 'food'
                  ? 'bg-emerald-500/20 text-emerald-300'
                  : shopType === 'grocery'
                  ? 'bg-lime-500/20 text-lime-300'
                  : shopType === 'pharmacy'
                  ? 'bg-rose-500/20 text-rose-300'
                  : shopType === 'dealer'
                  ? 'bg-sky-500/20 text-sky-300'
                  : shopType === 'gym'
                  ? 'bg-amber-500/20 text-amber-300'
                  : 'bg-cyan-500/20 text-cyan-300'
              }`}
            >
              {shopType === 'clothing' ? (
                <Shirt className="w-5 h-5" />
              ) : shopType === 'weapons' ? (
                <Crosshair className="w-5 h-5" />
              ) : shopType === 'food' ? (
                <Utensils className="w-5 h-5" />
              ) : shopType === 'grocery' ? (
                <ShoppingBasket className="w-5 h-5" />
              ) : shopType === 'pharmacy' ? (
                <HeartPulse className="w-5 h-5" />
              ) : shopType === 'dealer' ? (
                <Car className="w-5 h-5" />
              ) : shopType === 'gym' ? (
                <Dumbbell className="w-5 h-5" />
              ) : (
                <Scissors className="w-5 h-5" />
              )}
            </div>
            <div>
              <h2 className="font-display text-lg font-bold tracking-wide text-white leading-tight">
                {shopName}
              </h2>
              <p className="text-[11px] text-zinc-400">
                Баланс:{' '}
                <span className="font-mono-num font-bold text-emerald-400">${cash}</span>
                {(shopType === 'food' || shopType === 'pharmacy' || shopType === 'grocery') && (
                  <>
                    {' · Здоровье: '}
                    <span className="font-mono-num font-bold text-rose-400">{Math.round(health)}%</span>
                  </>
                )}
                {(shopType === 'weapons' || shopType === 'pharmacy') && (
                  <>
                    {' · Броня: '}
                    <span className="font-mono-num font-bold text-sky-400">{Math.round(armor)}%</span>
                  </>
                )}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-10 h-10 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 flex items-center justify-center shrink-0"
            aria-label="Закрыть магазин"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-3.5 overflow-y-auto flex flex-col gap-3">
          {shopType === 'clothing' ? (
            <div className="grid grid-cols-1 gap-2">
              {OUTFIT_CATALOG.map((item) => {
                const owned = styleState.ownedOutfits.includes(item.id);
                const equipped = styleState.equippedOutfit === item.id;
                const canAfford = cash >= item.price;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelectOutfit(item.id)}
                    className={`w-full rounded-xl p-3 border text-left flex items-center justify-between gap-3 transition-colors active:scale-[0.99] ${
                      equipped
                        ? 'bg-purple-500/20 border-purple-400'
                        : 'bg-zinc-950/70 border-white/10 hover:bg-zinc-800/70'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className="w-7 h-7 rounded-lg border border-white/25 shrink-0"
                        style={{ backgroundColor: item.swatch }}
                      />
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-white truncate">{item.name}</div>
                        <div className="text-[11px] text-zinc-400 truncate">{item.desc}</div>
                      </div>
                    </div>

                    {equipped ? (
                      <span className="px-2.5 py-1 rounded-lg bg-purple-500 text-white text-[11px] font-bold flex items-center gap-1 shrink-0">
                        <Check className="w-3.5 h-3.5" />
                        Надето
                      </span>
                    ) : owned ? (
                      <span className="px-2.5 py-1 rounded-lg bg-zinc-800 text-zinc-200 text-[11px] font-semibold shrink-0">
                        Надеть
                      </span>
                    ) : (
                      <span
                        className={`px-2.5 py-1 rounded-lg font-mono-num text-xs font-bold shrink-0 ${
                          canAfford
                            ? 'bg-amber-500 text-zinc-950'
                            : 'bg-zinc-800 text-zinc-500'
                        }`}
                      >
                        ${item.price}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          ) : shopType === 'weapons' ? (
            <div className="grid grid-cols-1 gap-2">
              {WEAPON_SHOP_CATALOG.map((item) => {
                const canAfford = cash >= item.price;
                const currentCount =
                  item.id === 'pistol' ||
                  item.id === 'smg' ||
                  item.id === 'shotgun' ||
                  item.id === 'rifle'
                    ? ammo[item.id]
                    : null;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onBuyWeaponItem(item.id)}
                    className="w-full rounded-xl p-3 border text-left flex items-center justify-between gap-3 bg-zinc-950/70 border-white/10 hover:bg-zinc-800/70 transition-colors active:scale-[0.99]"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-white flex items-center gap-2 truncate">
                        <span>{item.name}</span>
                        {currentCount !== null && (
                          <span className="text-[11px] font-mono-num text-orange-300">
                            ({currentCount} патр.)
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-zinc-400 truncate">{item.desc}</div>
                    </div>

                    <span
                      className={`px-3 py-1.5 rounded-lg font-mono-num text-xs font-bold shrink-0 ${
                        canAfford
                          ? 'bg-orange-500 text-zinc-950'
                          : 'bg-zinc-800 text-zinc-500'
                      }`}
                    >
                      ${item.price}
                    </span>
                  </button>
                );
              })}
            </div>
          ) : shopType === 'food' ? (
            <div className="grid grid-cols-1 gap-2">
              {FOOD_SHOP_CATALOG.map((item) => {
                const canAfford = cash >= item.price;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onBuyFoodItem(item.id)}
                    className="w-full rounded-xl p-3 border text-left flex items-center justify-between gap-3 bg-zinc-950/70 border-white/10 hover:bg-zinc-800/70 transition-colors active:scale-[0.99]"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-white truncate">{item.name}</div>
                      <div className="text-[11px] text-zinc-400 truncate">{item.desc}</div>
                    </div>
                    <span
                      className={`px-3 py-1.5 rounded-lg font-mono-num text-xs font-bold shrink-0 ${
                        canAfford ? 'bg-emerald-500 text-zinc-950' : 'bg-zinc-800 text-zinc-500'
                      }`}
                    >
                      ${item.price}
                    </span>
                  </button>
                );
              })}
            </div>
          ) : shopType === 'pharmacy' ? (
            <div className="grid grid-cols-1 gap-2">
              {PHARMACY_SHOP_CATALOG.map((item) => {
                const canAfford = cash >= item.price;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onBuyPharmacyItem(item.id)}
                    className="w-full rounded-xl p-3 border text-left flex items-center justify-between gap-3 bg-zinc-950/70 border-white/10 hover:bg-zinc-800/70 transition-colors active:scale-[0.99]"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-white truncate">{item.name}</div>
                      <div className="text-[11px] text-zinc-400 truncate">{item.desc}</div>
                    </div>
                    <span
                      className={`px-3 py-1.5 rounded-lg font-mono-num text-xs font-bold shrink-0 ${
                        canAfford ? 'bg-rose-500 text-white' : 'bg-zinc-800 text-zinc-500'
                      }`}
                    >
                      ${item.price}
                    </span>
                  </button>
                );
              })}
            </div>
          ) : shopType === 'dealer' ? (
            <div className="grid grid-cols-1 gap-2">
              {DEALER_SHOP_CATALOG.map((item) => {
                const canAfford = cash >= item.price;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onBuyDealerItem(item.id)}
                    className="w-full rounded-xl p-3 border text-left flex items-center justify-between gap-3 bg-zinc-950/70 border-white/10 hover:bg-zinc-800/70 transition-colors active:scale-[0.99]"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-white truncate">{item.name}</div>
                      <div className="text-[11px] text-zinc-400 truncate">{item.desc}</div>
                    </div>
                    <span
                      className={`px-3 py-1.5 rounded-lg font-mono-num text-xs font-bold shrink-0 ${
                        canAfford ? 'bg-sky-400 text-zinc-950' : 'bg-zinc-800 text-zinc-500'
                      }`}
                    >
                      ${item.price}
                    </span>
                  </button>
                );
              })}
            </div>
          ) : shopType === 'grocery' ? (
            <div className="grid grid-cols-1 gap-2">
              {GROCERY_SHOP_CATALOG.map((item) => {
                const canAfford = cash >= item.price;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onBuyGroceryItem?.(item.id)}
                    className="w-full rounded-xl p-3 border text-left flex items-center justify-between gap-3 bg-zinc-950/70 border-white/10 hover:bg-zinc-800/70 transition-colors active:scale-[0.99]"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-white truncate">{item.name}</div>
                      <div className="text-[11px] text-zinc-400 truncate">{item.desc}</div>
                    </div>
                    <span
                      className={`px-3 py-1.5 rounded-lg font-mono-num text-xs font-bold shrink-0 ${
                        canAfford ? 'bg-lime-400 text-zinc-950' : 'bg-zinc-800 text-zinc-500'
                      }`}
                    >
                      ${item.price}
                    </span>
                  </button>
                );
              })}
            </div>
          ) : shopType === 'barber' ? (
            <>
              <div>
                <div className="text-xs font-semibold text-zinc-300 mb-2">Цвет волос</div>
                <div className="flex flex-wrap gap-2">
                  {HAIR_COLOR_CATALOG.map((col) => {
                    const owned = styleState.ownedHairColors.includes(col.id);
                    const active = styleState.equippedHairColor === col.id;
                    return (
                      <button
                        key={col.id}
                        type="button"
                        onClick={() => onSelectHairColor(col.id)}
                        className={`px-2.5 py-1.5 rounded-xl border flex items-center gap-2 text-xs font-semibold active:scale-95 ${
                          active
                            ? 'bg-cyan-500/20 border-cyan-400 text-white'
                            : 'bg-zinc-950/70 border-white/15 text-zinc-300'
                        }`}
                      >
                        <span
                          className="w-4 h-4 rounded-full border border-white/30"
                          style={{ backgroundColor: col.css }}
                        />
                        <span>{col.name}</span>
                        {!owned && col.price > 0 && (
                          <span className="font-mono-num text-amber-400 text-[11px]">
                            ${col.price}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <div className="text-xs font-semibold text-zinc-300 mb-2">Стрижка</div>
                <div className="grid grid-cols-1 gap-2">
                  {HAIRSTYLE_CATALOG.map((item) => {
                    const owned = styleState.ownedHairstyles.includes(item.id);
                    const equipped = styleState.equippedHairstyle === item.id;
                    const canAfford = cash >= item.price;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => onSelectHairstyle(item.id)}
                        className={`w-full rounded-xl p-3 border text-left flex items-center justify-between gap-3 transition-colors active:scale-[0.99] ${
                          equipped
                            ? 'bg-cyan-500/20 border-cyan-400'
                            : 'bg-zinc-950/70 border-white/10 hover:bg-zinc-800/70'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="text-sm font-bold text-white truncate">{item.name}</div>
                          <div className="text-[11px] text-zinc-400 truncate">{item.desc}</div>
                        </div>

                        {equipped ? (
                          <span className="px-2.5 py-1 rounded-lg bg-cyan-500 text-zinc-950 text-[11px] font-bold flex items-center gap-1 shrink-0">
                            <Check className="w-3.5 h-3.5" />
                            Выбрано
                          </span>
                        ) : owned ? (
                          <span className="px-2.5 py-1 rounded-lg bg-zinc-800 text-zinc-200 text-[11px] font-semibold shrink-0">
                            Сделать
                          </span>
                        ) : (
                          <span
                            className={`px-2.5 py-1 rounded-lg font-mono-num text-xs font-bold shrink-0 ${
                              canAfford
                                ? 'bg-amber-500 text-zinc-950'
                                : 'bg-zinc-800 text-zinc-500'
                            }`}
                          >
                            ${item.price}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          ) : null}

          {shopType === 'gym' && playerStats && (
            <div className="space-y-3">
              <div className="grid grid-cols-3 gap-2">
                <div className="rounded-xl bg-zinc-950/80 border border-white/10 p-2.5 text-center">
                  <div className="text-[10px] text-emerald-400 font-semibold">Выносливость</div>
                  <div className="font-display text-lg font-bold text-white font-mono-num">
                    Ур. {playerStats.staminaLevel}
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-zinc-800 mt-1 overflow-hidden">
                    <div
                      className="h-full bg-emerald-400"
                      style={{ width: `${Math.min(100, playerStats.staminaLevel >= 10 ? 100 : (playerStats.staminaXp % 100))}%` }}
                    />
                  </div>
                </div>
                <div className="rounded-xl bg-zinc-950/80 border border-white/10 p-2.5 text-center">
                  <div className="text-[10px] text-amber-400 font-semibold">Сила / Урон</div>
                  <div className="font-display text-lg font-bold text-white font-mono-num">
                    Ур. {playerStats.strengthLevel}
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-zinc-800 mt-1 overflow-hidden">
                    <div
                      className="h-full bg-amber-400"
                      style={{ width: `${Math.min(100, playerStats.strengthLevel >= 10 ? 100 : (playerStats.strengthXp % 100))}%` }}
                    />
                  </div>
                </div>
                <div className="rounded-xl bg-zinc-950/80 border border-white/10 p-2.5 text-center">
                  <div className="text-[10px] text-sky-400 font-semibold">Лёгкие (нырок)</div>
                  <div className="font-display text-lg font-bold text-white font-mono-num">
                    Ур. {playerStats.oxygenLevel}
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-zinc-800 mt-1 overflow-hidden">
                    <div
                      className="h-full bg-sky-400"
                      style={{ width: `${Math.min(100, playerStats.oxygenLevel >= 10 ? 100 : (playerStats.oxygenXp % 100))}%` }}
                    />
                  </div>
                </div>
              </div>
              <div className="text-[11px] text-zinc-400">
                Тренируйте выносливость (долгий бег) и силу (усиление ударов в ближнем бою). Объём лёгких прокачивается под водой.
              </div>
              <div className="grid grid-cols-1 gap-2">
                {GYM_CATALOG.map((item) => {
                  const canAfford = cash >= item.price;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onBuyGymItem?.(item.id)}
                      className="w-full rounded-xl p-3 border text-left flex items-center justify-between gap-3 bg-zinc-950/70 border-white/10 hover:bg-zinc-800/70 active:scale-[0.99]"
                    >
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-white truncate">{item.name}</div>
                        <div className="text-[11px] text-zinc-400 truncate">{item.desc}</div>
                      </div>
                      <span
                        className={`px-2.5 py-1 rounded-lg font-mono-num text-xs font-bold shrink-0 ${
                          canAfford ? 'bg-amber-500 text-zinc-950' : 'bg-zinc-800 text-zinc-500'
                        }`}
                      >
                        ${item.price}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        <div className="px-4 py-2.5 border-t border-white/10 bg-zinc-950/60 flex justify-end shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs font-bold"
          >
            Готово
          </button>
        </div>
      </div>
    </div>
  );
}

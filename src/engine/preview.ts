import { ActionPreview, CombatMode, GameState, ScoundrelCard } from './types';

/**
 * Returns the maximum value of the last monster slain by the current weapon,
 * or null if no monster has been slain by this weapon yet.
 */
export function getWeaponCeiling(state: GameState): number | null {
  if (!state.equippedWeapon || state.slainStack.length === 0) {
    return null;
  }
  return state.slainStack[state.slainStack.length - 1].value;
}

/**
 * Strict official Scoundrel rule:
 * Once a weapon is used on a monster, it can ONLY be used to slay monsters
 * of a STRICTLY LOWER value (<) than the previous monster it had slain.
 */
export function canWeaponSlayMonster(state: GameState, monster: ScoundrelCard): boolean {
  if (monster.category !== 'monster' || !state.equippedWeapon) {
    return false;
  }
  const ceiling = getWeaponCeiling(state);
  if (ceiling === null) {
    return true;
  }
  return monster.value < ceiling;
}

/**
 * Pure side-effect-free forecast of playing a given card in the current state.
 * Drives the hover / pre-selection highlight and live HP projection (e.g., HP 20 -> 8).
 */
export function previewCardAction(
  state: GameState,
  card: ScoundrelCard,
  preferredCombatMode: CombatMode = 'weapon'
): ActionPreview {
  const currentHp = state.hp;
  const currentWeaponCeiling = getWeaponCeiling(state);

  if (card.category === 'weapon') {
    return {
      card,
      currentHp,
      nextHp: currentHp,
      hpDelta: 0,
      canUseWeapon: false,
      effectiveMode: null,
      damageTaken: 0,
      healedAmount: 0,
      potionWasted: false,
      replacesWeapon: state.equippedWeapon !== null,
      currentWeaponCeiling,
      newWeaponCeiling: null,
      isLethal: false,
    };
  }

  if (card.category === 'potion') {
    const isFullHp = currentHp >= state.maxHp;
    const isFinalBonusCard =
      state.dungeon.length === 0 && state.room.length === 1 && !state.potionUsedThisTurn;
    const potionWasted = state.potionUsedThisTurn || (isFullHp && !isFinalBonusCard);
    const nextHp = potionWasted
      ? currentHp
      : Math.min(state.maxHp, currentHp + card.value);
    const healedAmount = nextHp - currentHp;

    return {
      card,
      currentHp,
      nextHp,
      hpDelta: healedAmount,
      canUseWeapon: false,
      effectiveMode: null,
      damageTaken: 0,
      healedAmount,
      potionWasted,
      replacesWeapon: false,
      currentWeaponCeiling,
      newWeaponCeiling: currentWeaponCeiling,
      isLethal: false,
    };
  }

  // Monster combat forecast
  const canUseWeapon = canWeaponSlayMonster(state, card);
  const effectiveMode: CombatMode =
    preferredCombatMode === 'weapon' && canUseWeapon ? 'weapon' : 'barehanded';

  const damageTaken =
    effectiveMode === 'weapon' && state.equippedWeapon
      ? Math.max(0, card.value - state.equippedWeapon.value)
      : card.value;

  const nextHp = Math.max(0, currentHp - damageTaken);
  const hpDelta = nextHp - currentHp;
  const newWeaponCeiling =
    effectiveMode === 'weapon' ? card.value : currentWeaponCeiling;

  return {
    card,
    currentHp,
    nextHp,
    hpDelta,
    canUseWeapon,
    effectiveMode,
    damageTaken,
    healedAmount: 0,
    potionWasted: false,
    replacesWeapon: false,
    currentWeaponCeiling,
    newWeaponCeiling,
    isLethal: currentHp - damageTaken <= 0,
  };
}

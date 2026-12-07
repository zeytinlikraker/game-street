import { INGREDIENTS } from '../data/ingredients.js';
import { CUSTOMERS } from '../data/customers.js';
import { REQUESTS, getRequest } from '../data/requests.js';
import { DEFAULT_CUP } from '../data/cups.js';
import { DEFAULT_COAT } from '../data/upgrades.js';
import { createCup, isEmpty, pickIngredient, liquidColor, recipeKey } from '../systems/brew.js';
import { evaluate, tipFor } from '../systems/scoring.js';
import { chooseVisit, nextPhase } from '../systems/customerFlow.js';
import { record, rename, toggleFavorite } from '../systems/notebook.js';
import { getItem, isOwned, purchase } from '../systems/shop.js';

export default class GameState {
  constructor(save = null) {
    const starters = INGREDIENTS.filter((ingredient) => ingredient.price === 0).map((ingredient) => ingredient.id);
    this.cup = createCup();
    this.cupStyle = save?.cupStyle ?? DEFAULT_CUP;
    this.unlocked = [...new Set([...starters, ...(save?.unlocked ?? [])])];
    this.catCoat = save?.catCoat ?? DEFAULT_COAT;
    this.owned = save?.owned ?? [];
    this.hidden = save?.hidden ?? [];
    this.coins = save?.coins ?? 0;
    this.recipes = save?.recipes ?? {};
    this.visit = null;
    this.previousVisit = null;
    this.autoInvite = true;
    this.listeners = {};
  }

  on(event, listener) {
    (this.listeners[event] ??= []).push(listener);
  }

  emit(event, payload) {
    this.listeners[event]?.forEach((listener) => listener(payload));
  }

  pick(id) {
    if (!this.unlocked.includes(id)) return 'locked';
    const { cup, action } = pickIngredient(this.cup, id);
    this.cup = cup;
    this.emit('cup', { action, id });
    return action;
  }

  emptyCup() {
    if (isEmpty(this.cup)) return;
    const previous = this.cup;
    this.cup = createCup();
    this.emit('cup', { action: 'emptied', previous });
  }

  setAutoInvite(enabled) {
    if (this.autoInvite === enabled) return;
    this.autoInvite = enabled;
    this.emit('autoInvite', enabled);
  }

  callCustomer(random = Math.random) {
    if (this.visit) return false;
    const choice = chooseVisit({
      customers: CUSTOMERS,
      requests: REQUESTS,
      unlocked: this.unlocked,
      previous: this.previousVisit,
      random,
    });
    this.visit = { ...choice, phase: 'arriving', hinted: false, result: null };
    this.emit('visit', this.visit);
    return true;
  }

  advance(from) {
    if (this.visit?.phase !== from) return false;
    const phase = nextPhase(from);
    const paid = from === 'drinking';
    if (paid) this.coins += this.visit.result.tip;
    if (phase) {
      this.visit.phase = phase;
    } else {
      this.previousVisit = this.visit;
      this.visit = null;
    }
    if (paid) this.emit('coins', this.coins);
    this.emit('visit', this.visit);
    return true;
  }

  askHint() {
    if (this.visit?.phase !== 'waiting' || this.visit.hinted) return;
    this.visit.hinted = true;
    this.emit('hint', this.visit);
  }

  canServe() {
    return this.visit?.phase === 'waiting' && Boolean(this.cup.base);
  }

  serve() {
    if (!this.canServe()) return null;
    const served = this.cup;
    const key = recipeKey(served);
    const isNew = !this.recipes[key];
    const { requestId } = this.visit;
    const tier = evaluate(served, getRequest(requestId));
    this.recipes = record(this.recipes, { key, cup: served, tier, requestId, now: Date.now() });
    this.visit.result = { tier, isNew, key, tip: tipFor(tier, isNew), color: liquidColor(served) };
    this.cup = createCup();
    this.emit('cup', { action: 'served', previous: served });
    this.advance('waiting');
    this.emit('recipes', 'served');
    return this.visit.result;
  }

  prepare(key) {
    const recipe = this.recipes[key];
    if (!recipe || ![recipe.base, ...recipe.additions].every((id) => this.unlocked.includes(id))) return false;
    this.cup = { base: recipe.base, additions: [...recipe.additions] };
    this.emit('cup', { action: 'prepared' });
    return true;
  }

  renameRecipe(key, name) {
    this.recipes = rename(this.recipes, key, name);
    this.emit('recipes', 'renamed');
  }

  toggleFavorite(key) {
    this.recipes = toggleFavorite(this.recipes, key);
    this.emit('recipes', 'favorite');
  }

  isOwned(id) {
    const item = getItem(id);
    return Boolean(item) && isOwned(item, this);
  }

  hasDecor(id) {
    return this.owned.includes(id) && !this.hidden.includes(id);
  }

  buy(id) {
    const result = purchase(this, id);
    if (!result.ok) return false;
    const { item, ok, ...wallet } = result;
    Object.assign(this, wallet);
    this.select(item);
    this.emit('shop', { action: 'bought', item });
    return true;
  }

  addCoins(amount) {
    this.coins += amount;
    this.emit('coins', this.coins);
  }

  use(id) {
    if (!this.isOwned(id)) return false;
    const item = getItem(id);
    if (item.kind === 'ingredient') return false;
    if (item.kind === 'decor') {
      this.hidden = this.hidden.includes(id) ? this.hidden.filter((other) => other !== id) : [...this.hidden, id];
    } else {
      this.select(item);
    }
    this.emit('shop', { action: 'changed', item });
    return true;
  }

  select({ kind, id }) {
    if (kind === 'cup') this.cupStyle = id;
    if (kind === 'coat') this.catCoat = id;
  }

  snapshot() {
    const owed = this.visit?.phase === 'drinking' ? this.visit.result.tip : 0;
    return {
      coins: this.coins + owed,
      unlocked: this.unlocked,
      recipes: this.recipes,
      cupStyle: this.cupStyle,
      catCoat: this.catCoat,
      owned: this.owned,
      hidden: this.hidden,
    };
  }
}

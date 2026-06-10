import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../state/store';
import { Modal, burstConfetti } from '../components/ui';
import { yen, num } from '../utils';
import { PRODUCTS } from '../data/fakes';

const stars = (r) => '★'.repeat(Math.round(r)) + '☆'.repeat(5 - Math.round(r));

export default function Shop() {
  const { state, dispatch } = useStore();
  const nav = useNavigate();
  const [cart, setCart] = useState({}); // id -> qty
  const [checkout, setCheckout] = useState(false);

  const items = useMemo(
    () => Object.entries(cart).map(([id, qty]) => ({ ...PRODUCTS.find((p) => p.id === id), qty })),
    [cart]
  );
  const total = items.reduce((a, i) => a + i.price * i.qty, 0);
  const count = items.reduce((a, i) => a + i.qty, 0);
  const canPay = total > 0 && total <= state.bank.balance;

  const add = (id) => setCart((c) => ({ ...c, [id]: (c[id] || 0) + 1 }));
  const remove = (id) => setCart((c) => {
    const n = { ...c };
    if (--n[id] <= 0) delete n[id];
    return n;
  });

  const pay = () => {
    dispatch({
      type: 'PURCHASE',
      items: items.map((i) => ({ id: i.id, name: i.name, emoji: i.emoji, price: i.price, qty: i.qty })),
      total,
    });
    burstConfetti(120);
    setCart({});
    setCheckout(false);
    nav('/orders');
  };

  const buyNow = (p) => {
    if (p.price > state.bank.balance) return;
    dispatch({ type: 'PURCHASE', items: [{ id: p.id, name: p.name, emoji: p.emoji, price: p.price, qty: 1 }], total: p.price });
    burstConfetti(100);
    nav('/orders');
  };

  return (
    <div className="page">
      <div className="page-head">
        <h1>🛒 Amazoom</h1>
        <div className="chip prime">⚡ DOPAプライム会員 — 全品お急ぎ便無料(架空)</div>
      </div>

      <div className="product-grid">
        {PRODUCTS.map((p) => (
          <div key={p.id} className="card product">
            {p.tag && <span className="ptag">{p.tag}</span>}
            <div className="pimg">{p.emoji}</div>
            <div className="pname">{p.name}</div>
            <div className="prating">{stars(p.rating)} <span className="muted small">({num(p.reviews)})</span></div>
            <div className="pprice">{yen(p.price)}</div>
            <div className="pbtns">
              <button className="btn cartbtn" onClick={() => add(p.id)}>カートに入れる</button>
              <button className="btn primary" disabled={p.price > state.bank.balance} onClick={() => buyNow(p)}>今すぐ買う</button>
            </div>
          </div>
        ))}
      </div>

      {count > 0 && (
        <div className="cartbar">
          <span>🛒 {count}点 — <strong>{yen(total)}</strong></span>
          <button className="btn primary" onClick={() => setCheckout(true)}>レジに進む</button>
        </div>
      )}

      {checkout && (
        <Modal onClose={() => setCheckout(false)} wide>
          <h2>レジ 💳</h2>
          <div className="checkout-items">
            {items.map((i) => (
              <div key={i.id} className="checkout-item">
                <span className="ci-emoji">{i.emoji}</span>
                <span className="ci-name">{i.name}</span>
                <span className="qty-ctrl">
                  <button className="btn ghost small-btn" onClick={() => remove(i.id)}>−</button>
                  <span>{i.qty}</span>
                  <button className="btn ghost small-btn" onClick={() => add(i.id)}>+</button>
                </span>
                <span className="ci-price">{yen(i.price * i.qty)}</span>
              </div>
            ))}
          </div>
          <div className="payment card inner">
            <div>💳 DOPAカード •••• 4242(架空)</div>
            <div>📍 お届け先: ドーパミン市快楽区バズ通り1-2-3</div>
            <div>🚚 お急ぎ便(約5分でお届け・無料)</div>
          </div>
          <div className="checkout-foot">
            <div className="checkout-total">合計 <strong>{yen(total)}</strong></div>
            {!canPay && <div className="warn">残高が足りません!Studioで収益を回収しよう 🎬</div>}
            <button className="btn money big" disabled={!canPay} onClick={pay}>注文を確定する</button>
          </div>
        </Modal>
      )}
    </div>
  );
}

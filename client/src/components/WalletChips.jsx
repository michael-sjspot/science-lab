import { splitCoins } from '../utils/economy.js'

// 把铜币总额拆成金 / 银 / 铜三枚小徽章。
export default function WalletChips({ coins, showTotal = false, size = 'normal' }) {
  const { gold, silver, copper, total } = splitCoins(coins)
  return (
    <span className={`wallet-chips ${size}`}>
      <span className="wallet-chip gold" title={`${gold} 金币`}>
        <b>金</b>
        <strong>{gold}</strong>
      </span>
      <span className="wallet-chip silver" title={`${silver} 银币`}>
        <b>银</b>
        <strong>{silver}</strong>
      </span>
      <span className="wallet-chip copper" title={`${copper} 铜币`}>
        <b>铜</b>
        <strong>{copper}</strong>
      </span>
      {showTotal && <span className="wallet-total">共 {total} 铜币</span>}
    </span>
  )
}

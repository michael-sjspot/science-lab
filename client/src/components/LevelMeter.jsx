// 等级卡：等级、称号、经验条，个人中心 / 商店 / 背包共用。
export default function LevelMeter({ level, compact = false }) {
  if (!level) return null
  return (
    <div className={`level-meter ${compact ? 'compact' : ''}`}>
      <div className="level-badge">
        <span>Lv.</span>
        <strong>{level.level}</strong>
      </div>
      <div className="level-meter-body">
        <div className="level-meter-head">
          <strong>{level.title}</strong>
          <span>
            {level.current} / {level.need} 经验
          </span>
        </div>
        <div className="level-bar">
          <span style={{ width: `${level.progress}%` }} />
        </div>
        <p>{level.remaining > 0 ? `再获得 ${level.remaining} 经验升级` : '已经达到最高等级'}</p>
      </div>
    </div>
  )
}

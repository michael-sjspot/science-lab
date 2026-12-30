import { Link } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext.jsx'

export default function AdminHelp() {
  const { user, loading } = useAuth()
  const canManage = !!(user && (user.is_admin || user.is_vice_admin || user.is_developer))

  if (loading) {
    return (
      <div className="page">
        <div className="empty-state">正在加载…</div>
      </div>
    )
  }

  if (!canManage) {
    return (
      <div className="page">
        <nav className="breadcrumb">
          <Link to="/">首页</Link>
          <span>/</span>
          <span>帮助文档</span>
        </nav>
        <div className="panel">
          <strong>帮助文档仅对站长、副站长和开发者调试账号开放</strong>
          <p>登录有管理权限的账号后即可查看后台各功能的说明。</p>
          <div className="panel-actions">
            <Link to="/login" className="btn primary small">
              去登录
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="page admin-page">
      <nav className="breadcrumb">
        <Link to="/">首页</Link>
        <span>/</span>
        <Link to="/admin">管理后台</Link>
        <span>/</span>
        <span>帮助文档</span>
      </nav>

      <section className="page-head">
        <div>
          <span className="eyebrow">后台帮助</span>
          <h1>管理后台使用说明</h1>
          <p>这份文档解释后台登录密码验证、指令台用法、每个后台入口的作用、三种管理身份的权限区别，以及封禁与年级系统的规则。</p>
        </div>
        <div className="page-head-actions">
          <Link to="/admin" className="btn ghost small">
            返回管理后台
          </Link>
        </div>
      </section>

      <div className="admin-help">
        <section>
          <h2>一、三种管理身份</h2>
          <ul>
            <li>
              <strong>站长</strong>：第一个注册的普通账号自动成为站长，拥有全部管理权限。
            </li>
            <li>
              <strong>副站长</strong>：由站长或副站长在通讯录里任命，拥有与站长相同的全部管理权限：查看通讯录、调整奖励、管理勋章、管理公告、管理商店、封禁与解封普通账号、任命其他副站长。
            </li>
            <li>
              <strong>开发者调试</strong>：用户名固定为 <code>开发者调试</code>，密码是北京时间当天的日期（格式 <code>YYYY-MM-DD</code>，例如 <code>2026-12-30</code>），每天自动变化；账号在首次登录时自动创建，权限高于站长，普通用户、搜索、在线列表和好友里都看不到它。
            </li>
          </ul>
          <p>
            安全规则：站长与副站长之间<strong>不能互相封禁</strong>；开发者调试账号<strong>不能被封禁或任命</strong>；任何管理者都不能封禁自己的账号。
          </p>
        </section>

        <section>
          <h2>二、后台登录密码与指令台</h2>
          <ul>
            <li>
              进入任何 <code>/admin</code> 管理页面时，即使已经登录账号，也必须再次输入当前账号的<strong>登录密码</strong>。验证通过后，当前标签页 2 小时内有效；关闭标签页、点击「锁定后台」或登录过期后需要重新验证。
            </li>
            <li>
              开发者调试账号进入后台时，同样需要输入它的登录密码，即北京时间当天的日期（<code>YYYY-MM-DD</code>）。
            </li>
            <li>
              后台首页是一个类似 Minecraft 的<strong>指令台</strong>：在输入框中输入指令并按 Enter 执行，输入 <code>help</code> 可以查看常用指令列表；↑ / ↓ 翻看历史指令，Tab 可以补全指令名。
            </li>
            <li>
              指令台支持 <code>users [关键词]</code>、<code>online</code>、<code>stats</code>、<code>ban 用户名 [原因]</code>、<code>unban 用户名</code>、<code>vice 用户名</code>、<code>unvice 用户名</code>、<code>open 页面</code>、<code>clear</code>、<code>me</code>、<code>date</code>、<code>echo</code> 等指令。所有指令仍然受服务器权限和后台密码验证保护。
            </li>
            <li>
              登录、注册、修改密码和后台验证的输入框都关闭了浏览器自动填充，浏览器不会自动填入已保存的用户名或密码，也不容易弹出保存密码提示。
            </li>
          </ul>
        </section>

        <section>
          <h2>三、每个后台入口的作用</h2>
          <ol>
            <li>
              <strong>用户与通讯录（/admin/users）</strong>：查看全部注册用户的用户名、邮箱、年级、注册时间、最近在线时间和内容数量；可以复制邮箱、导出 CSV、站内群发；可以在某一行的「副站长」列任命或取消副站长；可以在「封禁」列填写原因并封禁普通账号。封禁会写入封禁时间、原因和操作人，同时立刻关闭对方的实时连接并让其退出登录，正在使用中的页面和会话也会失效。
            </li>
            <li>
              <strong>奖励设置（/admin/rewards）</strong>：调整打开新课程/演示、完成练习、发帖、评论、保存自由实验、结交好友时发放的经验和铜币。数值范围 0-1000，保存后立即对所有后续行为生效，已发放的奖励不会追溯修改。
            </li>
            <li>
              <strong>勋章管理（/admin/badges）</strong>：发布自定义勋章（名称、图标、等级、分组、达成条件和目标值），可以下架（暂停评定）、重新上架、修改或删除。内置勋章由系统维护，不能修改或删除。删除自定义勋章会同时移除用户已获得的该勋章记录。
            </li>
            <li>
              <strong>公告管理（/announcements）</strong>：发布站内公告，设置置顶、隐藏或重新展示，修改或删除已有公告。公告会显示在首页顶部和公告页。
            </li>
            <li>
              <strong>商店管理（/shop）</strong>：新增商品、设置价格、库存、分类和效果，给商品补货、下架或修改。库存为空表示不限量。
            </li>
            <li>
              <strong>学习内容（首页 / 学科页 / 练习页）</strong>：首页按年级展示学科，进入学科页后默认显示当前账号年级的内容，也可以切换「全部年级」；练习页可以按学科和年级查看课程与知识点，并只练某门课程的专属题。
            </li>
          </ol>
        </section>

        <section>
          <h2>四、封禁与踢下线是怎么实现的</h2>
          <ul>
            <li>封禁写入数据库后，对方所有需要登录的接口都会立刻返回「账号已被封禁」，无法继续发帖、练习、聊天或修改资料。</li>
            <li>若对方正在打开网页，服务端会通过实时连接发送封禁通知，前端收到后清除登录状态并退回未登录界面，正在使用的页面也会立即退出。</li>
            <li>解除封禁后，对方可以重新登录继续使用账号，原有学习记录、铜币、经验和帖子都会保留。</li>
          </ul>
        </section>

        <section>
          <h2>五、年级与课程数据</h2>
          <ul>
            <li>用户可以在注册时选择年级，也可以随时在个人主页「编辑资料」或右上角「更多」菜单里修改年级。</li>
            <li>首页、学科页和练习页会默认按账号年级展示内容，仍然可以手动切换「全部年级」或其它年级查看。</li>
            <li>六年级上册已补齐语文、英语、科学、道德与法治和数学等学科课程，每节课都包含知识点、学习提示和带解析小测。</li>
            <li>课程统计数据（学科数、互动实验数、知识主题数、题目数）由前端数据自动计算，不需要手动修改宣传数字。</li>
          </ul>
        </section>

        <section>
          <h2>六、日常维护建议</h2>
          <ul>
            <li>封禁前先确认对方不是站长、副站长或开发者调试账号；封禁原因会展示在个人主页上。</li>
            <li>任命副站长前确认对方是可信赖的同学，副站长拥有与站长相同的全部管理权限。</li>
            <li>开发者调试账号密码每天变化，不需要也不建议修改它的密码；如发现异常使用记录，可在通讯录查看其操作痕迹。</li>
            <li>重要数据（数据库文件）建议定期备份；主站与 Cloudflare Worker 两套部署的数据库需要分别迁移和备份。</li>
          </ul>
        </section>
      </div>
    </div>
  )
}

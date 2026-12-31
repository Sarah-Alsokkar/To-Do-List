import { useState, useEffect } from 'react'; // useEffect: إضافة خارج الدرس (للحفظ)
import './App.css';

const filters = [
  { key: 'all', label: 'الكل' },
  { key: 'left', label: 'المتبقية' },
  { key: 'done', label: 'المنجزة' },
];

export default function App() {
  // Boolean State: الثيم (false = فاتح ، true = داكن)
  const [isDark, setIsDark] = useState(false);
  // String State: النص المكتوب والفلتر المختار
  const [input, setInput] = useState('');
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  // Array of Objects: قائمة المهام
  // ===== إضافة: localStorage (ذُكرت في الدرس كتطوير لاحق) =====
  // لماذا؟ State ذاكرة مؤقتة تضيع عند تحديث الصفحة، و localStorage يحفظ المهام في المتصفح
  // القراءة: مرة واحدة عند أول عرض. التخزين نصوص فقط، لذلك نستخدم JSON.parse
  const [todos, setTodos] = useState(() => {
    const saved = localStorage.getItem('todos');
    return saved ? JSON.parse(saved) : [{ id: 1, title: 'مراجعة useState', done: false }];
  });

  // الحفظ: useEffect ينفّذ هذا الكود كلما تغيّرت todos
  useEffect(() => {
    localStorage.setItem('todos', JSON.stringify(todos));
  }, [todos]);
  // ===== نهاية الإضافة =====

  // قيم مشتقة: تُحسب في كل Render ولا تُخزّن
  const doneCount = todos.filter(t => t.done).length;
  const leftCount = todos.length - doneCount;
  const percent = todos.length ? Math.round((doneCount / todos.length) * 100) : 0;
  const visible = todos
    .filter(t => (filter === 'done' ? t.done : filter === 'left' ? !t.done : true))
    .filter(t => t.title.includes(search.trim())); // البحث الفوري

  function addTodo(e) {
    e.preventDefault(); // منع إعادة تحميل الصفحة
    const title = input.trim();
    if (!title) return; // لا مهام فارغة
    setTodos(prev => [...prev, { id: Date.now(), title, done: false }]);
    setInput('');
  }

  // تبديل الإتمام: map تنتج Array جديدة
  function toggleTodo(id) {
    setTodos(prev => prev.map(t => (t.id === id ? { ...t, done: !t.done } : t)));
  }

  // الحذف: filter تنتج Array جديدة
  function deleteTodo(id) {
    setTodos(prev => prev.filter(t => t.id !== id));
  }

  function clearDone() {
    setTodos(prev => prev.filter(t => !t.done));
  }

  // بطاقات الإحصائيات: كلها قيم مشتقة
  const stats = [
    { label: 'نسبة الإنجاز', value: percent, color: '#f0c46c' },
    { label: 'المتبقي', value: todos.length ? 100 - percent : 0, color: '#f6e7c8' },
  ];

  return (
    <div className={isDark ? 'app dark' : 'app'} dir="rtl">
      <div className="board">
        {/* القائمة الجانبية: أزرار الفلترة والثيم */}
        <aside>
          <h1>مهامي</h1>
          <nav>
            {filters.map(f => (
              <button key={f.key} className={filter === f.key ? 'active' : ''}
                onClick={() => setFilter(f.key)}>
                {f.label}
              </button>
            ))}
          </nav>
          <button className="theme" onClick={() => setIsDark(prev => !prev)}>
            {isDark ? '☀ الثيم الفاتح' : '☾ الثيم الداكن'}
          </button>
        </aside>

        <main>
          <header>
            <h2>📚 أهلاً بك، يومك منظّم ✒️</h2>
            <p>تطبيق مهام مبني بـ React لتطبيق درس useState Hook</p>
            <input value={search} onChange={e => setSearch(e.target.value)}
              placeholder="ابحث في المهام" aria-label="بحث" />
          </header>

          <section className="panel new">
            <h3>مهمة جديدة</h3>
            <form onSubmit={addTodo}>
              <input value={input} onChange={e => setInput(e.target.value)}
                placeholder="اكتب المهمة هنا" aria-label="مهمة جديدة" />
              <button type="submit">إضافة</button>
            </form>
          </section>

          <section className="panel">
            <h3>قائمة المهام</h3>
            <ul>
              {visible.map(todo => (
                <li key={todo.id} className={todo.done ? 'done' : ''}>
                  <button className="toggle" onClick={() => toggleTodo(todo.id)}>
                    <span className="check">{todo.done && '✓'}</span>
                    <span className="title">{todo.title}</span>
                  </button>
                  <button className="del" onClick={() => deleteTodo(todo.id)}>حذف</button>
                </li>
              ))}
            </ul>
            {visible.length === 0 && <p className="empty">لا توجد مهام مطابقة.</p>}
            {doneCount > 0 && (
              <button className="clear" onClick={clearDone}>حذف المهام المنجزة</button>
            )}
          </section>
        </main>

        <section className="stats">
          <div className="stat">
            <h3>كل المهام</h3>
            <strong>{todos.length}</strong>
            <p>{doneCount} منجزة، {leftCount} متبقية</p>
          </div>
          {stats.map(x => (
            <div className="stat" key={x.label}>
              <h3>{x.label}</h3>
              <div className="ring" style={{ '--p': x.value + '%', '--c': x.color }}>
                <span>{x.value}%</span>
              </div>
            </div>
          ))}
        </section>

        <footer>إعداد المهندسة سارة يوسف السكر</footer>
      </div>
    </div>
  );
}

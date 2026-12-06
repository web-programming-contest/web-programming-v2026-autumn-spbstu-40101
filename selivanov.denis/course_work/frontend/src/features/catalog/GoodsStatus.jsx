export default function GoodsStatus({status, retry}) {
  if (status === 'loading') {
    return <p role="status">Загружаем товары…</p>;
  }
  return (
    <div className="notice" role="alert">
      <p>
        Не удалось загрузить товары. Проверьте соединение и попробуйте ещё раз.
      </p>
      <button className="button" onClick={retry}>
        Повторить
      </button>
    </div>
  );
}

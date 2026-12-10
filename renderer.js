const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

async function render() {
  const [dishes, plan] = await Promise.all([api.listDishes(), api.getPlan()]);

  // Weekly plan
  const planEl = document.getElementById('plan');
  planEl.innerHTML = '';
  plan.forEach(({ day, dish_id }) => {
    const row = document.createElement('div');
    row.className = 'row';
    const label = document.createElement('label');
    label.textContent = DAYS[day];
    const select = document.createElement('select');
    select.innerHTML = '<option value="">— pick something —</option>';
    dishes.forEach((d) => {
      const opt = document.createElement('option');
      opt.value = d.id;
      opt.textContent = d.name;
      if (d.id === dish_id) opt.selected = true;
      select.appendChild(opt);
    });
    select.addEventListener('change', async () => {
      await api.setPlan(day, select.value ? Number(select.value) : null);
    });
    row.append(label, select);
    planEl.appendChild(row);
  });

  // Dish library
  const list = document.getElementById('dishes');
  list.innerHTML = '';
  dishes.forEach((d) => {
    const li = document.createElement('li');
    const info = document.createElement('div');
    const title = document.createElement('div');
    title.textContent = d.name;
    info.appendChild(title);
    if (d.notes) {
      const n = document.createElement('div');
      n.className = 'notes';
      n.textContent = d.notes;
      info.appendChild(n);
    }
    const del = document.createElement('button');
    del.className = 'del';
    del.textContent = '✕';
    del.title = 'Delete';
    del.addEventListener('click', async () => {
      await api.deleteDish(d.id);
      render();
    });
    li.append(info, del);
    list.appendChild(li);
  });
}

document.getElementById('add').addEventListener('click', async () => {
  const name = document.getElementById('name');
  const notes = document.getElementById('notes');
  if (!name.value.trim()) return;
  await api.addDish(name.value, notes.value);
  name.value = '';
  notes.value = '';
  name.focus();
  render();
});

document.getElementById('name').addEventListener('keydown', (e) => {
  if (e.key === 'Enter') document.getElementById('add').click();
});

document.getElementById('shuffle').addEventListener('click', async () => {
  await api.shuffle();
  render();
});

render();

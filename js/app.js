const repo = new EmployeeRepository();
const $ = (id) => document.getElementById(id);
const money = (n) => Number(n).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });

function cell(text, className) {
  const td = document.createElement("td");
  if (className) td.className = className;
  td.textContent = text;               // textContent keeps typed text from becoming HTML
  return td;
}

function currentType() {
  return EmployeeFactory.types().find((c) => c.TYPE === $("type").value);
}

function syncForm() {
  const t = currentType();
  if (!t) return;
  $("rateLabel").textContent = t.RATE_LABEL;
  $("extraWrap").hidden = !t.EXTRA_LABEL;
  if (t.EXTRA_LABEL) $("extraLabel").textContent = t.EXTRA_LABEL;
}

async function load() {
  const staff = await repo.all();
  // Polymorphism: one loop, a different pay formula for each type
  const total = staff.reduce((sum, e) => sum + e.monthlyPay(), 0);

  $("total").textContent = money(total);
  $("empty").hidden = staff.length > 0;
  $("rows").replaceChildren(...staff.map((e) => {
    const tr = document.createElement("tr");
    tr.append(
      cell(e.name),
      cell(e.constructor.LABEL, "tag t-" + e.constructor.TYPE),
      cell(money(e.rate), "num"),
      cell(e.extra ? money(e.extra) : "–", "num"),
      cell(money(e.monthlyPay()), "num")
    );
    const td = document.createElement("td");
    const btn = document.createElement("button");
    btn.className = "del";
    btn.textContent = "Delete";
    btn.onclick = async () => { await repo.delete(e.id); load(); };
    td.append(btn);
    tr.append(td);
    return tr;
  }));
}

$("type").onchange = syncForm;

$("add").onclick = async () => {
  $("error").textContent = "";
  try {
    const employee = EmployeeFactory.create($("type").value, $("name").value, $("rate").value, $("extra").value || 0);
    await repo.add(employee);
    $("name").value = $("rate").value = $("extra").value = "";
    load();
  } catch (err) {
    $("error").textContent = err.message;
  }
};

async function start() {
  $("type").replaceChildren(...EmployeeFactory.types().map((c) => new Option(c.LABEL, c.TYPE)));
  syncForm();
  try {
    await repo.seedIfEmpty();
    await load();
  } catch (err) {
    $("error").textContent = "Database could not open: " + err.message;
  }
}
start();

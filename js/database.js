/*
 * ENCAPSULATION: the only class that touches the database (IndexedDB, built into
 * the browser). The connection is private; the rest of the site only calls
 * all(), add(), delete().
 */
class EmployeeRepository {
  #dbPromise;

  constructor(dbName = "payroll_db_v2") {
    this.#dbPromise = this.#open(dbName);
  }

  #open(dbName) {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(dbName, 1);
      request.onupgradeneeded = () => {
        request.result.createObjectStore("employees", { keyPath: "id", autoIncrement: true });
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async #run(mode, action) {
    const db = await this.#dbPromise;
    return new Promise((resolve, reject) => {
      const tx = db.transaction("employees", mode);
      const request = action(tx.objectStore("employees"));
      tx.oncomplete = () => resolve(request.result);
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error);
    });
  }

  async all() {
    const rows = await this.#run("readonly", (store) => store.getAll());
    return rows.map((r) => EmployeeFactory.create(r.type, r.name, r.rate, r.extra, r.id));
  }

  add(employee) {
    return this.#run("readwrite", (store) => store.add(employee.toRecord()));
  }

  delete(id) {
    return this.#run("readwrite", (store) => store.delete(id));
  }

  async seedIfEmpty() {
    const count = await this.#run("readonly", (store) => store.count());
    if (count === 0) {
      await this.add(new Manager("Bumaya, Mark P.", 60000, 12000));
      await this.add(new FullTime("Dequito, Lujille F.", 35000));
      await this.add(new PartTime("Miranda, Michael M.", 180, 96));
      await this.add(new Intern("Ponteras, Arshell B.", 6000));
      await this.add(new FullTime("Ruaya, Ciarra Vanessa G.", 32000));
      await this.add(new PartTime("Tac-an, Cynth Lyle B.", 150, 80));
    }
  }
}

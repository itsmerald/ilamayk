/*
 * THE 4 PILLARS OF OOP
 *  Encapsulation : Employee keeps #name, #rate, #extra private; they change only
 *                  through validating setters.
 *  Abstraction   : Employee is abstract (cannot be created directly) and demands
 *                  every subclass define monthlyPay().
 *  Inheritance   : FullTime, PartTime, Intern extend Employee; Manager extends FullTime.
 *  Polymorphism  : each class has its own monthlyPay(); the total just calls it on
 *                  every employee without caring which type it is.
 */
class Employee {
  static TYPE = "";
  static LABEL = "";
  static RATE_LABEL = "Rate";
  static EXTRA_LABEL = null;          // null = this type has no extra field

  #id; #name; #rate; #extra;          // private fields

  constructor(name, rate, extra = 0, id = null) {
    if (new.target === Employee) {
      throw new TypeError("Employee is abstract. Create FullTime, Manager, PartTime or Intern.");
    }
    this.#id = id;
    this.name = name;                 // these go through the setters below
    this.rate = rate;
    this.extra = extra;
  }

  get id() { return this.#id; }
  get name() { return this.#name; }
  get rate() { return this.#rate; }
  get extra() { return this.#extra; }

  set name(value) {
    const v = String(value ?? "").trim();
    if (v.length < 2 || v.length > 60) throw new Error("Name must be 2 to 60 characters.");
    this.#name = v;
  }

  set rate(value) {
    const n = Employee.#toNumber(value, this.constructor.RATE_LABEL);
    this._validateRate(n);            // subclasses can tighten the rule
    this.#rate = n;
  }

  set extra(value) {
    if (this.constructor.EXTRA_LABEL === null) { this.#extra = 0; return; }
    const n = Employee.#toNumber(value, this.constructor.EXTRA_LABEL);
    this._validateExtra(n);
    this.#extra = n;
  }

  static #toNumber(value, label) {
    const n = Number(value);
    if (value === "" || value === null || Number.isNaN(n)) throw new Error(`${label} must be a number.`);
    if (n < 0 || n > 10000000) throw new Error(`${label} must be between 0 and 10,000,000.`);
    return n;
  }

  // hooks that subclasses may override
  _validateRate(value) {}
  _validateExtra(value) {}

  // every concrete employee MUST define how it is paid
  monthlyPay() {
    throw new Error("Subclasses must implement monthlyPay().");
  }

  toRecord() {                        // what gets stored in the database
    const c = this.constructor;
    return { type: c.TYPE, name: this.name, rate: this.rate, extra: this.extra };
  }
}

class FullTime extends Employee {
  static TYPE = "fulltime";
  static LABEL = "Full-time";
  static RATE_LABEL = "Monthly salary";
  monthlyPay() { return this.rate; }
}

class Manager extends FullTime {      // second level of inheritance
  static TYPE = "manager";
  static LABEL = "Manager";
  static EXTRA_LABEL = "Monthly bonus";
  monthlyPay() { return super.monthlyPay() + this.extra; }
}

class PartTime extends Employee {
  static TYPE = "parttime";
  static LABEL = "Part-time";
  static RATE_LABEL = "Hourly rate";
  static EXTRA_LABEL = "Hours this month";
  _validateExtra(value) {
    if (value > 200) throw new Error("Part-timers can log at most 200 hours a month.");
  }
  monthlyPay() { return this.rate * this.extra; }
}

class Intern extends Employee {
  static TYPE = "intern";
  static LABEL = "Intern";
  static RATE_LABEL = "Monthly stipend";
  static MAX_STIPEND = 8000;
  _validateRate(value) {
    if (value > Intern.MAX_STIPEND) throw new Error("Intern stipend cannot exceed 8,000.");
  }
  monthlyPay() { return this.rate; }
}

// Turns a type string into the right subclass
class EmployeeFactory {
  static #classes = [FullTime, Manager, PartTime, Intern];

  static create(type, name, rate, extra = 0, id = null) {
    const Cls = EmployeeFactory.#classes.find((c) => c.TYPE === type);
    if (!Cls) throw new Error("Unknown employee type.");
    return new Cls(name, rate, extra, id);
  }

  static types() { return EmployeeFactory.#classes; }
}

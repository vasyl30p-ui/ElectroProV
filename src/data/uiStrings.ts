import type { Lang } from '../types';

export interface UiStrings {
  subtitle: string;
  heroHeading: string;
  heroLead: string;
  backHome: string;
  nav: {
    home: string;
    sim: string;
    calc: string;
    led: string;
    rebt: string;
    safety: string;
  };
  cards: {
    sim: { title: string; desc: string; meta: string };
    calc: { title: string; desc: string; meta: string };
    rebt: { title: string; desc: string; meta: string };
    dict: { title: string; desc: string; meta: string };
    led: { title: string; desc: string; meta: string };
    builder: { title: string; desc: string; meta: string };
    earth: { title: string; desc: string; meta: string };
    safety: { title: string; desc: string; meta: string };
  };
  homeStats: {
    circuitsActive: string;
    prlChecked: string;
    termsCount: string;
    feedbackCta: string;
  };
  calc: {
    title: string;
    lead: string;
    presetsLabel: string;
    p1: string;
    p2: string;
    p3: string;
    p4: string;
    powerLabel: string;
    lengthLabel: string;
    lineTypeLabel: string;
    optFuerza: string;
    optLuz: string;
    optDI: string;
    supplyLabel: string;
    supply230: string;
    supply400: string;
    pfLabel: string;
    tempLabel: string;
    resCurrent: string;
    resCable: string;
    resPia: string;
    resTube: string;
    resDrop: string;
    tubeMinVerify: string;
    okStatus: string;
    noteStatus: string;
    errPower: string;
    errLength: string;
    errPf: string;
    errDropLimit: string;
    errOutside: string;
    disclaimer: string;
    dropGaugeLabel: string;
    crossSectionLabel: string;
    limitLabel: string;
  };
  sim: {
    title: string;
    lead: string;
    rule: string;
    gMain: string;
    g1: string;
    g2: string;
    g3: string;
    testBtn: string;
    allOn: string;
    allOff: string;
    activeLoad: string;
    circuitsOn: string;
    warnTurnOnMain: string;
    warnTurnOnParent: string;
    trippedMsg: string;
    d_iga: string;
    d_id1: string;
    d_id2: string;
    d_id3: string;
    d_c1: string;
    d_c2: string;
    d_c3: string;
    d_c4: string;
    d_c5: string;
    d_c6: string;
    d_c7: string;
    d_c8: string;
    rcdLabel: string;
  };
  earth: {
    title: string;
    lead: string;
    sectionTypeLabel: string;
    options: {
      buried: string;
      conduit: string;
      mainBond: string;
      supplementary: string;
      cpc: string;
    };
    phaseSectionLabel: string;
    systemLabel: string;
    envLabel: string;
    dry: string;
    wet: string;
    rcdLabel: string;
    raLabel: string;
    raPlaceholder: string;
    minSectionLabel: string;
    maxRaLabel: string;
    raOk: string;
    raHigh: string;
    raInvalid: string;
    raTnNote: string;
    raItNote: string;
    raTtPrompt: string;
    bondingNote: string;
    cards: Array<{ title: string; body: string }>;
  };
  led: {
    noDriver: string;
    mainsDrop: string;
    mainsWarn: string;
    invalidLength: string;
    invalidPower: string;
    invalidCable: string;
    loadTooLarge: string;
    recommendedStd: string;
    searchPlaceholder: string;
    sectionsCount: string;
    dropThreshold: string;
    noResults: string;
  };
  builder: {
    title: string;
    lead: string;
    type: string;
    scenario: string;
    len: string;
    wm: string;
    volt: string;
    cableLen: string;
    color: string;
    place: string;
    dimmer: string;
    types: {
      strip: string;
      cob: string;
      neon: string;
      panel: string;
      lamp: string;
    };
    scenarios: {
      deco48: string;
      deco96: string;
      work144: string;
      main192: string;
    };
    volts: {
      auto: string;
      v5: string;
      v12: string;
      v24: string;
      v36: string;
      v44: string;
      v48: string;
      v230Rect: string;
      v230Direct: string;
    };
    colors: {
      warm: string;
      neutral: string;
      cold: string;
      rgb: string;
    };
    places: {
      kitchen: string;
      bath: string;
      room: string;
      facade: string;
    };
    no: string;
    yes: string;
    previewTitle: string;
    turnOn: string;
    turnOff: string;
    brightness: string;
    total: string;
    driver: string;
    noDriver: string;
    current: string;
    ip: string;
    recommendedCable: string;
    dropEstimate: string;
    shopTitle: string;
    copyList: string;
    copied: string;
    copyFailed: string;
    warnGood: string;
    warnBath230: string;
    warnLong12: string;
    warnLong5: string;
    warnDimmer: string;
    warnMultiFeed: string;
    warnProfile: string;
    warnHighPower: string;
    warnKitchenLow: string;
    warnShort24: string;
    warnInvalid: string;
    shopStrip: string;
    shopDriver: string;
    shopMains: string;
    shopProfile: string;
    shopCable: string;
    shopDimmer: string;
  };
  rebt: {
    title: string;
    lead: string;
    bathTitle: string;
    bathHint: string;
    zones: Array<{
      id: string;
      name: string;
      limit: string;
      ip: string;
      detail: string;
    }>;
  };
  dict: {
    title: string;
    searchPlaceholder: string;
    details: string;
    collapse: string;
    empty: string;
  };
  feedback: {
    title: string;
    sub: string;
    lblType: string;
    opt1: string;
    opt2: string;
    opt3: string;
    lblMsg: string;
    placeholder: string;
    send: string;
    sending: string;
    sent: string;
    error: string;
    empty: string;
    privacyNote: string;
  };
}

export const UI: Record<Lang, UiStrings> = {
  ua: {
    subtitle: 'Інструмент електрика та симулятор щитка REBT',
    heroHeading: 'Робочий інструмент електрика для норм REBT',
    heroLead:
      'Перевірені калькулятори перерізу й заземлення, інтерактивний щиток з 3 диференціалами, довідник LED, конструктор освітлення та пам’ятка PRL (RD 614/2001).',
    backHome: 'На головну',
    nav: {
      home: 'Огляд',
      sim: 'Щиток',
      calc: 'Калькулятор',
      led: 'LED',
      rebt: 'Норми',
      safety: 'PRL',
    },
    cards: {
      sim: {
        title: 'Симулятор щитка',
        desc: 'Збірка щитка IGA, 3 ПЗВ та ліній PIA з тестом витоку',
        meta: '3 групи · 12 апаратів',
      },
      calc: {
        title: 'Калькулятори REBT',
        desc: 'Струм, кабель Cu (70 °C), автомат PIA, гофра та ΔU',
        meta: '230 / 400 V · ΔU',
      },
      rebt: {
        title: 'Норми REBT',
        desc: 'Таблиці ITC-BT-25, кольори проводів та зони у ванній',
        meta: 'ITC-BT-17 / 18 / 19 / 25 / 27',
      },
      dict: {
        title: 'Словник електрика',
        desc: 'Термінологія UA / ES / EN з практичними поясненнями',
        meta: '22 терміни',
      },
      led: {
        title: 'Всі LED і діоди',
        desc: 'Напруги 5–230 В, драйвери, стрічки, діагностика й калькулятор',
        meta: '29 розділів · ΔU',
      },
      builder: {
        title: 'Зібрати свій LED',
        desc: 'Вибір довжини, кольору, напруги та безпечний список покупок',
        meta: 'Живе прев’ю · 2700–6500K',
      },
      earth: {
        title: 'Заземлення (ITC-BT-18)',
        desc: 'Системи TN / TT / IT, перерізи PE, Ra та зрівнювання потенціалів',
        meta: 'Ut 24 / 50 V',
      },
      safety: {
        title: 'Техніка безпеки (PRL)',
        desc: '5 золотих правил, рукавички, дистанції RD 614/2001 та PAS 112',
        meta: 'RD 614/2001',
      },
    },
    homeStats: {
      circuitsActive: 'Увімкнено ліній у щитку',
      prlChecked: 'Золоті правила PRL',
      termsCount: 'Термінів у словнику',
      feedbackCta: 'Відгук / Ідеї',
    },
    calc: {
      title: 'Калькулятор REBT',
      lead: 'Попередній підбір перерізу кабелю (Cu), автомата PIA та діаметра гофри з урахуванням температури провідника.',
      presetsLabel: 'Швидкі сценарії',
      p1: 'Світло 1.5 кВт',
      p2: 'Бойлер 2.5 кВт',
      p3: 'Розетки 3.5 кВт',
      p4: 'Ввід 9.2 кВт (DI)',
      powerLabel: 'Потужність (Вт)',
      lengthLabel: 'Довжина лінії (м)',
      lineTypeLabel: 'Тип лінії (ліміт ΔU)',
      optFuerza: 'Розетки / Сила (макс. 5%)',
      optLuz: 'Освітлення (макс. 3%)',
      optDI: 'Ввід від лічильника DI (макс. 1%)',
      supplyLabel: 'Мережа та фазність',
      supply230: '230 V · Однофазна (1-Ф)',
      supply400: '400 V · Трифазна (3-Ф)',
      pfLabel: 'Коеф. потужності (cos φ)',
      tempLabel: 'Температура жили (ρ)',
      resCurrent: 'Струм (I)',
      resCable: 'Кабель (Cu)',
      resPia: 'Автомат (PIA)',
      resTube: 'Гофра (Tubo)',
      resDrop: 'Падіння напруги (ΔU)',
      tubeMinVerify: 'мін. / перевірити',
      okStatus: 'Переріз відповідає попередньому розрахунку струму та падіння напруги.',
      noteStatus: 'Остаточний підбір перевір за способом прокладання, температурою, пучкованням і струмами КЗ.',
      errPower: 'Введи потужність від 1 до 100 000 Вт.',
      errLength: 'Введи довжину лінії від 0.1 до 500 м.',
      errPf: 'Коефіцієнт cos φ має бути в межах від 0.50 до 1.00.',
      errDropLimit: 'Для цієї довжини та навантаження навіть 95 мм² перевищує ліміт ΔU.',
      errOutside: 'Струм перевищує 63 A — потрібен інженерний розрахунок поза стандартним підбором.',
      disclaimer:
        'Допоміжний розрахунок: остаточний підбір перевіряє кваліфікований електрик за REBT, UNE-HD 60364 і фактичними умовами монтажу.',
      dropGaugeLabel: 'Запас падіння напруги',
      crossSectionLabel: 'Переріз жили Cu',
      limitLabel: 'ліміт',
    },
    sim: {
      title: 'Симулятор щитка REBT',
      lead: 'Клацай вимикачі, перевіряй залежність ліній від головного IGA та тестуй кожне ПЗВ окремо.',
      rule: 'Поділ на 3 диференціали (ID 1–3) — найкраща практика в Іспанії: витік у пральній машині не вимкне світло, холодильник чи Wi-Fi.',
      gMain: 'Ввідний захист (9.2 кВт / 10 мм²)',
      g1: 'Група 1: Освітлення та розетки (ID 1)',
      g2: 'Група 2: Кухня, плита та вологі зони (ID 2)',
      g3: 'Група 3: Холодильник, клімат та безпека (ID 3)',
      testBtn: 'Тест ID',
      allOn: 'Увімкнути все',
      allOff: 'Вимкнути все',
      activeLoad: 'Орієнтовне навантаження',
      circuitsOn: 'Ліній під напругою',
      warnTurnOnMain: 'Спочатку увімкніть головний ввідний автомат IGA 40A.',
      warnTurnOnParent: 'Спочатку увімкніть відповідний диференціал (ПЗВ) цієї групи.',
      trippedMsg: 'Спрацювало ПЗВ ID {g} (30 mA). Знеструмлено лише Групу {g} — інші групи залишаються під напругою.',
      d_iga: 'Головний автомат + реле напруги (PCS)',
      d_id1: 'Диференціал 30 mA (Група 1)',
      d_id2: 'Диференціал 30 mA (Група 2)',
      d_id3: 'Диференціал 30 mA (Група 3)',
      d_c1: 'C1: Освітлення (1.5 мм²)',
      d_c2: 'C2: Загальні розетки (2.5 мм²)',
      d_c3: 'C3: Плита та духовка (6 мм²)',
      d_c4: 'C4: Пралка / Бойлер (4 мм²)',
      d_c5: 'C5: Розетки кухні / ванної (2.5 мм²)',
      d_c6: 'C6: Холодильник / Морозилка (2.5 мм²)',
      d_c7: 'C7: Кондиціонер / Clima (6 мм²)',
      d_c8: 'C8: Сигналізація / Wi-Fi / Дім (1.5 мм²)',
      rcdLabel: 'ПЗВ',
    },
    earth: {
      title: 'Заземлення (ITC-BT-18)',
      lead: 'Розрахунок перерізів захисних провідників та перевірка допустимого опору контуру для систем TT, TN та IT.',
      sectionTypeLabel: 'Ділянка контуру заземлення',
      options: {
        buried: 'Магістраль у землі без труби (гола мідь)',
        conduit: 'Магістраль у трубі (в ізоляції)',
        mainBond: 'Головне зрівнювання потенціалів',
        supplementary: 'Додаткове зрівнювання у ванній',
        cpc: 'Захисний провідник лінії (PE / CPC)',
      },
      phaseSectionLabel: 'Переріз фазного провідника (мм²)',
      systemLabel: 'Система заземлення',
      envLabel: 'Середовище (напруга дотику)',
      dry: 'Сухе (50 V)',
      wet: 'Вологе (24 V)',
      rcdLabel: 'Номінал ПЗВ (IΔn)',
      raLabel: 'Виміряний опір Ra (Ω)',
      raPlaceholder: 'Наприклад, 18',
      minSectionLabel: 'Мінімальний переріз (Cu)',
      maxRaLabel: 'Макс. Ra для TT (Ut / IΔn)',
      raOk: 'Ra допустимий для системи TT за обраним ПЗВ.',
      raHigh: 'Ra перевищує допустимий поріг — потрібно покращити контур або зменшити IΔn.',
      raInvalid: 'Введи коректне значення Ra в межах від 0 до 10 000 Ω.',
      raTnNote: 'Для системи TN перевіряють петлю фаза–нуль (Zs) та час відключення автомата, а не лише формулу TT.',
      raItNote: 'Для системи IT контроль першого замикання виконує пристрій контролю ізоляції (IMD).',
      raTtPrompt: 'Введи виміряне значення Ra (більше 0 Ω), щоб перевірити відповідність.',
      bondingNote: 'Для ванної: 4 мм² без механічного захисту або 2.5 мм² у трубі/коробом.',
      cards: [
        {
          title: 'Ревізійний колодязь (Arqueta de tierra)',
          body: '• Обов’язково встановлюється з лючком для доступу.\n• Усередині має бути роз’ємна клема (puente de comprobación) для вимірювання опору телурометром.',
        },
        {
          title: 'Зрівнювання потенціалів (ITC-BT-27)',
          body: '• У ванній кімнаті перевіряють додаткове зрівнювання потенціалів та з’єднують доступні одночасно металеві частини із захисним провідником PE.',
        },
        {
          title: 'Опір контуру та ПЗВ',
          body: '• Максимальна напруга дотику: 24 V (вологі приміщення) та 50 V (сухі).\n• Для TT перевіряють Ra ≤ Ut / IΔn. На практиці в будівлях Іспанії часто орієнтуються на нижчі значення (наприклад ≤ 37 Ω або згідно з проєктом).',
        },
      ],
    },
    led: {
      noDriver: 'Без блока (напряму AC)',
      mainsDrop: 'Мережа 230 V AC',
      mainsWarn: 'Режим 230 V AC: захист ПЗВ 30 mA, ізоляцію та клас IP перевіряє кваліфікований електрик.',
      invalidLength: 'Довжина стрічки має бути від 0.1 до 100 м.',
      invalidPower: 'Потужність має бути від 0.1 до 100 Вт/м.',
      invalidCable: 'Довжина кабелю: 0–500 м, переріз: 0.5–16 мм².',
      loadTooLarge: 'Сумарна потужність перевищує 10 000 Вт.',
      recommendedStd: 'Стандартний блок',
      searchPlaceholder: 'Пошук по розділах LED...',
      sectionsCount: 'розділів',
      dropThreshold: 'поріг 5%',
      noResults: 'За цим запитом розділів не знайдено.',
    },
    builder: {
      title: 'Зібрати свій LED',
      lead: 'Налаштуй тип, довжину, колірну температуру й місце монтажу — отримаєш живе прев’ю та безпечний список покупок.',
      type: 'Тип світильника',
      scenario: 'Сценарій освітлення',
      len: 'Довжина (м)',
      wm: 'Потужність (Вт/м)',
      volt: 'Напруга живлення',
      cableLen: 'Кабель від блока до стрічки (м)',
      color: 'Колір світла',
      place: 'Місце монтажу',
      dimmer: 'Димер (регулятор яскравості)',
      types: {
        strip: 'LED-стрічка SMD',
        cob: 'Стрічка COB (суцільна)',
        neon: 'Гнучкий LED-неон',
        panel: 'Світлодіодна панель',
        lamp: 'Лампа',
      },
      scenarios: {
        deco48: 'Декоративна підсвітка · 4.8 Вт/м',
        deco96: 'М’яка підсвітка · 9.6 Вт/м',
        work144: 'Робоча зона · 14.4 Вт/м',
        main192: 'Основне світло · 19.2 Вт/м',
      },
      volts: {
        auto: 'Автоматично під довжину',
        v5: '5 V DC (USB / адреса)',
        v12: '12 V DC (з блоком)',
        v24: '24 V DC (з блоком)',
        v36: '36 V DC (з блоком)',
        v44: '44 V DC (з блоком)',
        v48: '48 V DC (з блоком)',
        v230Rect: '230 V AC з випрямлячем (крок 1 м)',
        v230Direct: '230 V AC Direct / IC (крок 10–25 см)',
      },
      colors: {
        warm: 'Теплий 2700K',
        neutral: 'Нейтральний 4000K',
        cold: 'Холодний 6500K',
        rgb: 'RGB колір',
      },
      places: {
        kitchen: 'Кухня (IP44 / біля мийки IP65)',
        bath: 'Ванна (IP65)',
        room: 'Кімната (IP20)',
        facade: 'Фасад / вулиця (IP65–IP67)',
      },
      no: 'Ні',
      yes: 'Так',
      previewTitle: 'Інтерактивний попередній перегляд',
      turnOn: 'Увімкнути світло',
      turnOff: 'Вимкнути світло',
      brightness: 'Яскравість',
      total: 'Загальна потужність',
      driver: 'Блок живлення (запас 30%)',
      noDriver: 'Без блока (напряму 230 V AC)',
      current: 'Струм',
      ip: 'Ступінь захисту',
      recommendedCable: 'Рекомендований кабель',
      dropEstimate: 'Падіння в кабелі',
      shopTitle: 'Список покупок (REBT)',
      copyList: 'Скопіювати список',
      copied: 'Список скопійовано у буфер обміну',
      copyFailed: 'Не вдалося скопіювати автоматично — виділи текст вручну',
      warnGood: 'Конфігурація збалансована за напругою, запасом живлення та IP.',
      warnBath230: 'REBT ITC-BT-27: у зонах ванної біля води використовуй SELV/MBTS (≤30 V DC, зона 0 — до 12 V AC), блок живлення поза зонами 0–2.',
      warnLong12: '12 V на довжині понад 5 м помітно тьмяніє в кінці — краще 24 V або двостороннє живлення.',
      warnLong5: '5 V не підходить для суцільної лінії понад 3 м — максимум 2–3 м одним відрізком.',
      warnDimmer: 'Димер потрібен сумісний з LED (PWM для DC або trailing edge RC для dimmable 230 V AC).',
      warnMultiFeed: 'Для такого струму й довжини підключай відрізки паралельно до блока живлення або живи з двох кінців.',
      warnProfile: 'Понад 10 Вт/м — обов’язково алюмінієвий профіль для тепловідведення.',
      warnHighPower: 'Висока потужність на великій довжині — є ризик перегріву, краще 9.6–14.4 Вт/м або поділ на групи.',
      warnKitchenLow: 'Для робочої зони кухні 4.8 Вт/м замало — краще 14.4 Вт/м.',
      warnShort24: 'Для короткої лінії до 2 м підійде як 12 V, так і 24 V.',
      warnInvalid: 'Перевір довжину (0.1–100 м), потужність (0.1–100 Вт/м) та довжину кабелю (0–500 м).',
      shopStrip: 'LED {type} {volt}, {wm} Вт/м, {ip} — {len} м ({total} Вт)',
      shopDriver: 'Блок живлення {volt} V DC, {std} Вт ({amp} A), запас ≥30%',
      shopMains: 'Підключення напряму до 230 V AC (ПЗВ 30 mA, заглушка + герметик на зрізі)',
      shopProfile: 'Алюмінієвий профіль + матовий розсіювач — {len} м',
      shopCable: 'Кабель Cu {sec} мм² (розрахункове падіння {drop}%)',
      shopDimmer: 'PWM-димер {volt} V DC від {amp} A',
    },
    rebt: {
      title: 'Довідник норм REBT',
      lead: 'Ключові таблиці та вимоги іспанського регламенту низької напруги з інтерактивною схемою зон у ванній кімнаті.',
      bathTitle: 'Інтерактивні зони безпеки у ванній (ITC-BT-27)',
      bathHint: 'Натисни або обери зону на схемі, щоб побачити допустиму напругу, клас IP та правила встановлення.',
      zones: [
        {
          id: 'z0',
          name: 'Зона 0',
          limit: 'Макс. 12 V AC / 30 V DC SELV',
          ip: 'IPX7',
          detail: 'Усередині ванни або душового піддона. Вимикачі й розетки суворо заборонені.',
        },
        {
          id: 'z1',
          name: 'Зона 1',
          limit: 'SELV або стаціонарні водонагрівачі',
          ip: 'IPX4 (IPX5 зі струменями)',
          detail: 'Над ванною чи піддоном до висоти 2.25 м. Дозволено лише відповідне захищене обладнання.',
        },
        {
          id: 'z2',
          name: 'Зона 2',
          limit: 'Клас II / бритвена розетка з трансформатором',
          ip: 'IPX4',
          detail: '60 см навколо краю ванни/душу. Звичайні розетки 230 V та вимикачі заборонені.',
        },
        {
          id: 'out',
          name: 'Поза зонами',
          limit: '230 V під захистом ПЗВ 30 mA',
          ip: 'Стандарт (IP20+)',
          detail: 'Понад 60 см від краю ванни або душу. Можна ставити стандартні розетки та вимикачі.',
        },
      ],
    },
    dict: {
      title: 'Словник електрика',
      searchPlaceholder: 'Пошук термінів UA / ES / EN...',
      details: 'Детальніше',
      collapse: 'Згорнути',
      empty: 'За цим запитом термінів не знайдено.',
    },
    feedback: {
      title: 'Написати розробнику',
      sub: 'Маєш ідею, знайшов помилку чи хочеш додати новий термін у словник? Повідомлення відправиться напряму.',
      lblType: 'Тема повідомлення',
      opt1: 'Ідея для покращення застосунку',
      opt2: 'Новий термін для словника',
      opt3: 'Повідомити про помилку',
      lblMsg: 'Твоє повідомлення',
      placeholder: 'Опиши пропозицію або знайдену помилку...',
      send: 'Надіслати повідомлення',
      sending: 'Надсилання...',
      sent: 'Дякуємо! Повідомлення успішно надіслано.',
      error: 'Не вдалося надіслати зараз. Перевір інтернет і спробуй ще раз.',
      empty: 'Спочатку напиши текст повідомлення.',
      privacyNote: 'Повідомлення передається через сторонній сервіс обробки форм Web3Forms (api.web3forms.com).',
    },
  },
  es: {
    subtitle: 'Herramienta para electricistas y simulador REBT',
    heroHeading: 'Kit técnico de electricista según normativa REBT',
    heroLead:
      'Calculadoras de sección y puesta a tierra con temperatura real del conductor, cuadro interactivo de 3 diferenciales, guía LED y referencia PRL (RD 614/2001).',
    backHome: 'Inicio',
    nav: {
      home: 'Inicio',
      sim: 'Cuadro',
      calc: 'Cálculo',
      led: 'LED',
      rebt: 'Normas',
      safety: 'PRL',
    },
    cards: {
      sim: {
        title: 'Simulador de cuadro',
        desc: 'Cuadro IGA, 3 diferenciales ID y circuitos PIA con prueba de fuga',
        meta: '3 grupos · 12 aparatos',
      },
      calc: {
        title: 'Calculadoras REBT',
        desc: 'Corriente, cable Cu (70 °C), PIA, tubo corrugado y caída ΔU',
        meta: '230 / 400 V · ΔU',
      },
      rebt: {
        title: 'Normativa REBT',
        desc: 'Tablas ITC-BT-25, colores de cable y volúmenes de baño',
        meta: 'ITC-BT-17 / 18 / 19 / 25 / 27',
      },
      dict: {
        title: 'Diccionario eléctrico',
        desc: 'Términos UA / ES / EN con explicaciones prácticas de obra',
        meta: '22 términos',
      },
      led: {
        title: 'Todos los LED y diodos',
        desc: 'Tensiones 5–230 V, fuentes, tiras, diagnóstico y calculadora',
        meta: '29 secciones · ΔU',
      },
      builder: {
        title: 'Monta tu LED',
        desc: 'Elige longitud, color, tensión y genera una lista segura de compra',
        meta: 'Vista previa · 2700–6500K',
      },
      earth: {
        title: 'Puesta a tierra (ITC-BT-18)',
        desc: 'Esquemas TN / TT / IT, secciones PE, Ra y equipotencialidad',
        meta: 'Ut 24 / 50 V',
      },
      safety: {
        title: 'Seguridad Eléctrica (PRL)',
        desc: '5 reglas de oro, guantes, distancias RD 614/2001 y PAS 112',
        meta: 'RD 614/2001',
      },
    },
    homeStats: {
      circuitsActive: 'Circuitos activos en cuadro',
      prlChecked: 'Reglas de oro PRL',
      termsCount: 'Términos en diccionario',
      feedbackCta: 'Sugerencias',
    },
    calc: {
      title: 'Calculadora REBT',
      lead: 'Cálculo preliminar de sección de cable (Cu), automático PIA y tubo corrugado según temperatura de servicio.',
      presetsLabel: 'Escenarios rápidos',
      p1: 'Luz 1.5 kW',
      p2: 'Termo 2.5 kW',
      p3: 'Enchufes 3.5 kW',
      p4: 'Entrada 9.2 kW (DI)',
      powerLabel: 'Potencia (W)',
      lengthLabel: 'Longitud de línea (m)',
      lineTypeLabel: 'Tipo de circuito (límite ΔU)',
      optFuerza: 'Enchufes / Fuerza (máx. 5%)',
      optLuz: 'Alumbrado (máx. 3%)',
      optDI: 'Derivación Individual DI (máx. 1%)',
      supplyLabel: 'Red y fases',
      supply230: '230 V · Monofásica (1-F)',
      supply400: '400 V · Trifásica (3-F)',
      pfLabel: 'Factor de potencia (cos φ)',
      tempLabel: 'Temperatura conductor (ρ)',
      resCurrent: 'Corriente (I)',
      resCable: 'Cable (Cu)',
      resPia: 'Automático (PIA)',
      resTube: 'Tubo corrugado',
      resDrop: 'Caída de tensión (ΔU)',
      tubeMinVerify: 'mín. / verificar',
      okStatus: 'Sección acorde al cálculo preliminar de intensidad y caída de tensión.',
      noteStatus: 'La selección final depende del método de instalación, temperatura, agrupamiento y cortocircuito.',
      errPower: 'Introduce una potencia entre 1 y 100 000 W.',
      errLength: 'Introduce una longitud entre 0.1 y 500 m.',
      errPf: 'El factor cos φ debe estar entre 0.50 y 1.00.',
      errDropLimit: 'Para esta longitud y carga, ni 95 mm² cumple el límite de ΔU.',
      errOutside: 'La corriente supera 63 A — requiere cálculo de proyecto fuera de la selección automática.',
      disclaimer:
        'Cálculo orientativo: la selección definitiva debe verificarla un instalador autorizado según REBT y UNE-HD 60364.',
      dropGaugeLabel: 'Margen de caída de tensión',
      crossSectionLabel: 'Sección Cu',
      limitLabel: 'límite',
    },
    sim: {
      title: 'Simulador de cuadro REBT',
      lead: 'Pulsa los interruptores, comprueba la dependencia del IGA general y prueba cada diferencial por separado.',
      rule: 'Dividir en 3 diferenciales (ID 1–3) es la mejor práctica en España: una fuga en la lavadora no apaga la luz, la nevera ni el Wi-Fi.',
      gMain: 'Protección general (9.2 kW / 10 mm²)',
      g1: 'Grupo 1: Alumbrado y enchufes (ID 1)',
      g2: 'Grupo 2: Cocina, fuerza y baño (ID 2)',
      g3: 'Grupo 3: Nevera, clima y seguridad (ID 3)',
      testBtn: 'Test ID',
      allOn: 'Encender todo',
      allOff: 'Apagar todo',
      activeLoad: 'Carga estimada',
      circuitsOn: 'Circuitos con tensión',
      warnTurnOnMain: 'Primero activa el interruptor general IGA 40A.',
      warnTurnOnParent: 'Primero activa el diferencial (ID) correspondiente a este grupo.',
      trippedMsg: 'Disparó el diferencial ID {g} (30 mA). Solo cayó el Grupo {g}; los demás grupos siguen con tensión.',
      d_iga: 'IGA general + sobretensiones (PCS)',
      d_id1: 'Diferencial 30 mA (Grupo 1)',
      d_id2: 'Diferencial 30 mA (Grupo 2)',
      d_id3: 'Diferencial 30 mA (Grupo 3)',
      d_c1: 'C1: Alumbrado (1.5 mm²)',
      d_c2: 'C2: Tomas uso general (2.5 mm²)',
      d_c3: 'C3: Cocina y horno (6 mm²)',
      d_c4: 'C4: Lavadora / Termo (4 mm²)',
      d_c5: 'C5: Enchufes cocina / baño (2.5 mm²)',
      d_c6: 'C6: Frigorífico / Congelador (2.5 mm²)',
      d_c7: 'C7: Aire acondicionado (6 mm²)',
      d_c8: 'C8: Alarma / Wi-Fi / Domótica (1.5 mm²)',
      rcdLabel: 'ID',
    },
    earth: {
      title: 'Puesta a tierra (ITC-BT-18)',
      lead: 'Cálculo de conductores de protección y verificación de resistencia Ra para esquemas TT, TN e IT.',
      sectionTypeLabel: 'Tramo de puesta a tierra',
      options: {
        buried: 'Línea principal enterrada (cobre desnudo)',
        conduit: 'Línea principal bajo tubo (aislado)',
        mainBond: 'Equipotencial principal (edificio)',
        supplementary: 'Equipotencial suplementaria (baños)',
        cpc: 'Conductor de protección de circuito (PE)',
      },
      phaseSectionLabel: 'Sección del conductor de fase (mm²)',
      systemLabel: 'Esquema de conexión',
      envLabel: 'Entorno (tensión de contacto)',
      dry: 'Seco (50 V)',
      wet: 'Húmedo (24 V)',
      rcdLabel: 'Sensibilidad ID (IΔn)',
      raLabel: 'Resistencia Ra medida (Ω)',
      raPlaceholder: 'Ejemplo: 18',
      minSectionLabel: 'Sección mínima exigida (Cu)',
      maxRaLabel: 'Ra máx. en TT (Ut / IΔn)',
      raOk: 'Ra admisible para esquema TT con el diferencial elegido.',
      raHigh: 'Ra supera el límite permitido — mejora la puesta a tierra o reduce IΔn.',
      raInvalid: 'Introduce un valor de Ra válido entre 0 y 10 000 Ω.',
      raTnNote: 'En esquema TN se verifica la impedancia del bucle de defecto (Zs) y tiempo de disparo, no solo la fórmula TT.',
      raItNote: 'En esquema IT el primer defecto se vigila mediante controlador permanente de aislamiento (IMD).',
      raTtPrompt: 'Introduce un valor de Ra (> 0 Ω) para verificar cumplimiento.',
      bondingNote: 'En baños: 4 mm² sin protección mecánica o 2.5 mm² protegido.',
      cards: [
        {
          title: 'Arqueta de tierra registrable',
          body: '• Debe quedar siempre accesible mediante tapa de registro.\n• En su interior es obligatorio el puente de comprobación (borne seccionable) para medir con telurómetro.',
        },
        {
          title: 'Conexión equipotencial (ITC-BT-27)',
          body: '• En cuartos de baño se verifica la conexión equipotencial suplementaria uniendo masas metálicas accesibles al conductor PE.',
        },
        {
          title: 'Resistencia de tierra y diferencial',
          body: '• Tensión límite de contacto: 24 V (húmedos) y 50 V (secos).\n• En TT se comprueba Ra ≤ Ut / IΔn. En la práctica española suelen exigirse valores mucho menores según proyecto.',
        },
      ],
    },
    led: {
      noDriver: 'Sin fuente (directo AC)',
      mainsDrop: 'Red 230 V AC',
      mainsWarn: 'Modo 230 V AC: diferencial 30 mA, aislamiento e IP deben ser verificados por un electricista cualificado.',
      invalidLength: 'La longitud debe estar entre 0.1 y 100 m.',
      invalidPower: 'La potencia debe estar entre 0.1 y 100 W/m.',
      invalidCable: 'Cable: 0–500 m, sección: 0.5–16 mm².',
      loadTooLarge: 'La potencia total supera 10 000 W.',
      recommendedStd: 'Fuente estándar',
      searchPlaceholder: 'Buscar en secciones LED...',
      sectionsCount: 'secciones',
      dropThreshold: 'límite 5%',
      noResults: 'No se encontraron secciones para esa búsqueda.',
    },
    builder: {
      title: 'Monta tu LED',
      lead: 'Configura tipo, longitud, temperatura de color y lugar — obtendrás una vista previa y una lista segura de compra.',
      type: 'Tipo de luminaria',
      scenario: 'Escenario de luz',
      len: 'Longitud (m)',
      wm: 'Potencia (W/m)',
      volt: 'Tensión',
      cableLen: 'Cable desde la fuente (m)',
      color: 'Color de luz',
      place: 'Lugar de instalación',
      dimmer: 'Regulador (dimmer)',
      types: {
        strip: 'Tira LED SMD',
        cob: 'Tira COB (continua)',
        neon: 'Neón LED flexible',
        panel: 'Panel LED',
        lamp: 'Lámpara',
      },
      scenarios: {
        deco48: 'Decorativa · 4.8 W/m',
        deco96: 'Ambiente · 9.6 W/m',
        work144: 'Zona de trabajo · 14.4 W/m',
        main192: 'Luz principal · 19.2 W/m',
      },
      volts: {
        auto: 'Automática según longitud',
        v5: '5 V DC (USB / digital)',
        v12: '12 V DC (con fuente)',
        v24: '24 V DC (con fuente)',
        v36: '36 V DC (con fuente)',
        v44: '44 V DC (con fuente)',
        v48: '48 V DC (con fuente)',
        v230Rect: '230 V AC con rectificador (corte 1 m)',
        v230Direct: '230 V AC Direct / IC (corte 10–25 cm)',
      },
      colors: {
        warm: 'Cálido 2700K',
        neutral: 'Neutro 4000K',
        cold: 'Frío 6500K',
        rgb: 'Color RGB',
      },
      places: {
        kitchen: 'Cocina (IP44 / fregadero IP65)',
        bath: 'Baño (IP65)',
        room: 'Habitación (IP20)',
        facade: 'Fachada / exterior (IP65–IP67)',
      },
      no: 'No',
      yes: 'Sí',
      previewTitle: 'Vista previa interactiva',
      turnOn: 'Encender',
      turnOff: 'Apagar',
      brightness: 'Brillo',
      total: 'Potencia total',
      driver: 'Fuente (margen 30%)',
      noDriver: 'Sin fuente (directo 230 V AC)',
      current: 'Corriente',
      ip: 'Protección IP',
      recommendedCable: 'Cable recomendado',
      dropEstimate: 'Caída estimada',
      shopTitle: 'Lista de compra (REBT)',
      copyList: 'Copiar lista',
      copied: 'Lista copiada al portapapeles',
      copyFailed: 'No se pudo copiar automáticamente — copia el texto manualmente',
      warnGood: 'Configuración equilibrada en tensión, margen de fuente e IP.',
      warnBath230: 'REBT ITC-BT-27: cerca del agua usa SELV/MBTS (≤30 V DC, Volumen 0 hasta 12 V AC) con la fuente fuera de volúmenes 0–2.',
      warnLong12: '12 V en más de 5 m pierde brillo al final — mejor 24 V o alimentar desde ambos extremos.',
      warnLong5: '5 V no es adecuado para más de 3 m en un tramo continuo.',
      warnDimmer: 'Usa dimmer compatible con LED (PWM para DC o trailing edge RC para 230 V AC dimmable).',
      warnMultiFeed: 'Para esta corriente y longitud alimenta en paralelo desde la fuente o por ambos extremos.',
      warnProfile: 'Más de 10 W/m requiere perfil de aluminio obligatorio para disipar calor.',
      warnHighPower: 'Potencia elevada en tirada larga: riesgo de sobrecalentamiento; mejor 9.6–14.4 W/m o dividir en tramos.',
      warnKitchenLow: 'Para encimera de cocina 4.8 W/m es poco — se recomienda 14.4 W/m.',
      warnShort24: 'Para menos de 2 m sirven tanto 12 V como 24 V.',
      warnInvalid: 'Revisa longitud (0.1–100 m), potencia (0.1–100 W/m) y cable (0–500 m).',
      shopStrip: 'LED {type} {volt}, {wm} W/m, {ip} — {len} m ({total} W)',
      shopDriver: 'Fuente {volt} V DC, {std} W ({amp} A), margen ≥30%',
      shopMains: 'Conexión directa a 230 V AC (ID 30 mA, tapón final sellado)',
      shopProfile: 'Perfil de aluminio + difusor opal — {len} m',
      shopCable: 'Cable Cu {sec} mm² (caída estimada {drop}%)',
      shopDimmer: 'Dimmer PWM {volt} V DC mínimo {amp} A',
    },
    rebt: {
      title: 'Normativa REBT',
      lead: 'Tablas clave del reglamento electrotécnico de baja tensión con esquema interactivo de volúmenes en baños.',
      bathTitle: 'Volúmenes de seguridad en baños (ITC-BT-27)',
      bathHint: 'Toca una zona del diagrama para consultar la tensión admitida, grado IP y restricciones.',
      zones: [
        {
          id: 'z0',
          name: 'Volumen 0',
          limit: 'Máx. 12 V AC / 30 V DC MBTS',
          ip: 'IPX7',
          detail: 'Interior de bañera o plato de ducha. Prohibidos interruptores y enchufes.',
        },
        {
          id: 'z1',
          name: 'Volumen 1',
          limit: 'MBTS o termos eléctricos fijos',
          ip: 'IPX4 (IPX5 con chorros)',
          detail: 'Sobre bañera o ducha hasta 2.25 m de altura. Solo aparatos específicamente protegidos.',
        },
        {
          id: 'z2',
          name: 'Volumen 2',
          limit: 'Clase II / toma afeitadora aislada',
          ip: 'IPX4',
          detail: '60 cm alrededor de la bañera o ducha. Prohibidas tomas convencionales 230 V.',
        },
        {
          id: 'out',
          name: 'Fuera de volúmenes',
          limit: '230 V con diferencial 30 mA',
          ip: 'Estándar (IP20+)',
          detail: 'A más de 60 cm del borde. Permitidas tomas e interruptores convencionales.',
        },
      ],
    },
    dict: {
      title: 'Diccionario eléctrico',
      searchPlaceholder: 'Buscar términos UA / ES / EN...',
      details: 'Ver detalle',
      collapse: 'Ocultar',
      empty: 'No se encontraron términos para esa búsqueda.',
    },
    feedback: {
      title: 'Contactar al desarrollador',
      sub: '¿Tienes una idea, encontraste un error o quieres proponer un término? El mensaje llega directamente.',
      lblType: 'Asunto del mensaje',
      opt1: 'Idea para mejorar la aplicación',
      opt2: 'Nuevo término para el diccionario',
      opt3: 'Reportar un error',
      lblMsg: 'Tu mensaje',
      placeholder: 'Escribe aquí tu sugerencia o error detectado...',
      send: 'Enviar mensaje',
      sending: 'Enviando...',
      sent: '¡Gracias! Mensaje enviado correctamente.',
      error: 'No se pudo enviar ahora. Comprueba tu conexión y reintenta.',
      empty: 'Escribe primero el texto del mensaje.',
      privacyNote: 'El formulario se procesa mediante el servicio externo Web3Forms (api.web3forms.com).',
    },
  },
  en: {
    subtitle: 'Electrician toolkit & REBT panel simulator',
    heroHeading: 'Field-ready electrician toolkit for REBT standards',
    heroLead:
      'Validated cable and earthing calculators using operating conductor temperature, 3-RCD interactive panel simulator, LED guide and PRL safety deck (RD 614/2001).',
    backHome: 'Home',
    nav: {
      home: 'Home',
      sim: 'Panel',
      calc: 'Calculator',
      led: 'LED',
      rebt: 'REBT',
      safety: 'PRL',
    },
    cards: {
      sim: {
        title: 'Panel Simulator',
        desc: 'IGA, 3 RCDs and PIA circuits with live leak testing',
        meta: '3 groups · 12 devices',
      },
      calc: {
        title: 'REBT Calculators',
        desc: 'Current, Cu cable (70 °C), PIA breaker, conduit and ΔU',
        meta: '230 / 400 V · ΔU',
      },
      rebt: {
        title: 'REBT Standards',
        desc: 'ITC-BT-25 tables, wire colors and interactive bathroom zones',
        meta: 'ITC-BT-17 / 18 / 19 / 25 / 27',
      },
      dict: {
        title: 'Dictionary',
        desc: 'UA / ES / EN electrical terminology with field notes',
        meta: '22 terms',
      },
      led: {
        title: 'All LED & Diodes',
        desc: '5–230 V systems, drivers, strips, diagnostics & calculator',
        meta: '29 sections · ΔU',
      },
      builder: {
        title: 'Build Your LED',
        desc: 'Length, color temp, voltage & safe shopping checklist',
        meta: 'Live preview · 2700–6500K',
      },
      earth: {
        title: 'Earthing (ITC-BT-18)',
        desc: 'TN / TT / IT systems, PE sizing, Ra & equipotential bonding',
        meta: 'Ut 24 / 50 V',
      },
      safety: {
        title: 'Electrical Safety (PRL)',
        desc: '5 golden rules, gloves, RD 614/2001 distances & PAS 112',
        meta: 'RD 614/2001',
      },
    },
    homeStats: {
      circuitsActive: 'Active panel circuits',
      prlChecked: 'PRL golden rules',
      termsCount: 'Dictionary terms',
      feedbackCta: 'Feedback',
    },
    calc: {
      title: 'REBT Calculator',
      lead: 'Preliminary copper cable sizing, PIA breaker rating and conduit diameter using real conductor temperature.',
      presetsLabel: 'Quick presets',
      p1: 'Lighting 1.5 kW',
      p2: 'Heater 2.5 kW',
      p3: 'Sockets 3.5 kW',
      p4: 'Main 9.2 kW (DI)',
      powerLabel: 'Power (W)',
      lengthLabel: 'Line length (m)',
      lineTypeLabel: 'Circuit type (ΔU limit)',
      optFuerza: 'Sockets / Power (max 5%)',
      optLuz: 'Lighting (max 3%)',
      optDI: 'Main Feeder DI (max 1%)',
      supplyLabel: 'Grid & phase',
      supply230: '230 V · Single-phase (1-Ph)',
      supply400: '400 V · Three-phase (3-Ph)',
      pfLabel: 'Power factor (cos φ)',
      tempLabel: 'Conductor temp (ρ)',
      resCurrent: 'Current (I)',
      resCable: 'Cable (Cu)',
      resPia: 'Breaker (PIA)',
      resTube: 'Conduit (Tubo)',
      resDrop: 'Voltage drop (ΔU)',
      tubeMinVerify: 'min. / verify',
      okStatus: 'Section meets the preliminary current and voltage-drop calculation.',
      noteStatus: 'Final sizing depends on installation method, ambient temperature, grouping and short-circuit check.',
      errPower: 'Enter power between 1 and 100,000 W.',
      errLength: 'Enter length between 0.1 and 500 m.',
      errPf: 'Power factor cos φ must be between 0.50 and 1.00.',
      errDropLimit: 'At this length and load, even 95 mm² exceeds the ΔU limit.',
      errOutside: 'Current exceeds 63 A — requires project engineering outside standard sizing.',
      disclaimer:
        'Preliminary calculation: final selection must be verified by a qualified electrician under REBT and UNE-HD 60364.',
      dropGaugeLabel: 'Voltage drop headroom',
      crossSectionLabel: 'Cu cross-section',
      limitLabel: 'limit',
    },
    sim: {
      title: 'REBT Panel Simulator',
      lead: 'Toggle breakers, verify upstream dependency on the main IGA and leak-test every RCD group independently.',
      rule: 'Splitting circuits across 3 RCDs (ID 1–3) is best practice in Spain: a washer leak will not cut power to lights, fridge or Wi-Fi.',
      gMain: 'Main protection (9.2 kW / 10 mm²)',
      g1: 'Group 1: Lighting & sockets (ID 1)',
      g2: 'Group 2: Kitchen, stove & wet zones (ID 2)',
      g3: 'Group 3: Fridge, climate & security (ID 3)',
      testBtn: 'Test ID',
      allOn: 'All ON',
      allOff: 'All OFF',
      activeLoad: 'Estimated active load',
      circuitsOn: 'Live circuits',
      warnTurnOnMain: 'Turn on the main IGA 40A breaker first.',
      warnTurnOnParent: 'Turn on the parent RCD for this group first.',
      trippedMsg: 'RCD ID {g} (30 mA) tripped. Only Group {g} lost power — other groups stay live.',
      d_iga: 'Main breaker + surge protector (PCS)',
      d_id1: 'RCD 30 mA (Group 1)',
      d_id2: 'RCD 30 mA (Group 2)',
      d_id3: 'RCD 30 mA (Group 3)',
      d_c1: 'C1: Lighting (1.5 mm²)',
      d_c2: 'C2: General sockets (2.5 mm²)',
      d_c3: 'C3: Stove & oven (6 mm²)',
      d_c4: 'C4: Washer / Heater (4 mm²)',
      d_c5: 'C5: Kitchen / Bath sockets (2.5 mm²)',
      d_c6: 'C6: Fridge / Freezer (2.5 mm²)',
      d_c7: 'C7: Air conditioning (6 mm²)',
      d_c8: 'C8: Alarm / Wi-Fi / Smart home (1.5 mm²)',
      rcdLabel: 'RCD',
    },
    earth: {
      title: 'Earthing / Grounding (ITC-BT-18)',
      lead: 'Protective conductor sizing and earth resistance checks across TT, TN and IT earthing arrangements.',
      sectionTypeLabel: 'Earthing conductor type',
      options: {
        buried: 'Main buried conductor (bare copper)',
        conduit: 'Main conductor in conduit (insulated)',
        mainBond: 'Main equipotential bonding (building)',
        supplementary: 'Supplementary bonding (bathrooms)',
        cpc: 'Circuit protective conductor (PE / CPC)',
      },
      phaseSectionLabel: 'Phase conductor size (mm²)',
      systemLabel: 'Earthing system',
      envLabel: 'Environment (touch voltage)',
      dry: 'Dry (50 V)',
      wet: 'Wet (24 V)',
      rcdLabel: 'RCD rating (IΔn)',
      raLabel: 'Measured Ra (Ω)',
      raPlaceholder: 'Example: 18',
      minSectionLabel: 'Minimum required size (Cu)',
      maxRaLabel: 'Max Ra in TT (Ut / IΔn)',
      raOk: 'Ra complies for TT with the selected RCD.',
      raHigh: 'Ra exceeds the limit — improve the earth electrode or lower IΔn.',
      raInvalid: 'Enter a valid Ra value between 0 and 10,000 Ω.',
      raTnNote: 'In TN systems, check fault loop impedance (Zs) and breaker trip time rather than the TT formula alone.',
      raItNote: 'In IT systems, the first insulation fault is monitored by an IMD device.',
      raTtPrompt: 'Enter a measured Ra (> 0 Ω) to check compliance.',
      bondingNote: 'Bathrooms: 4 mm² mechanically unprotected or 2.5 mm² protected.',
      cards: [
        {
          title: 'Inspection Pit (Arqueta de tierra)',
          body: '• Must remain accessible via a removable cover.\n• Must include a test link (puente de comprobación) to isolate and measure resistance with an earth tester.',
        },
        {
          title: 'Equipotential Bonding (ITC-BT-27)',
          body: '• In bathrooms, verify supplementary bonding linking simultaneously accessible metal parts to the protective conductor.',
        },
        {
          title: 'Earth Resistance & RCD',
          body: '• Max touch voltage: 24 V (wet) and 50 V (dry).\n• For TT check Ra ≤ Ut / IΔn. In Spanish practice, lower targets are often required depending on design.',
        },
      ],
    },
    led: {
      noDriver: 'No driver (direct AC)',
      mainsDrop: 'Mains 230 V AC',
      mainsWarn: '230 V AC mains mode: 30 mA RCD, insulation and IP rating must be verified by a qualified electrician.',
      invalidLength: 'Length must be between 0.1 and 100 m.',
      invalidPower: 'Power must be between 0.1 and 100 W/m.',
      invalidCable: 'Cable: 0–500 m, section: 0.5–16 mm².',
      loadTooLarge: 'Total load exceeds 10,000 W.',
      recommendedStd: 'Standard driver',
      searchPlaceholder: 'Search LED sections...',
      sectionsCount: 'sections',
      dropThreshold: '5% limit',
      noResults: 'No LED sections match your search.',
    },
    builder: {
      title: 'Build Your LED',
      lead: 'Select type, length, color temperature and environment for a live preview and safe shopping checklist.',
      type: 'Fixture type',
      scenario: 'Lighting scenario',
      len: 'Length (m)',
      wm: 'Power (W/m)',
      volt: 'Supply voltage',
      cableLen: 'Cable from driver (m)',
      color: 'Light color',
      place: 'Location',
      dimmer: 'Dimmer',
      types: {
        strip: 'SMD LED Strip',
        cob: 'COB Strip (dotless)',
        neon: 'Flexible LED Neon',
        panel: 'LED Panel',
        lamp: 'Bulb / Lamp',
      },
      scenarios: {
        deco48: 'Decorative · 4.8 W/m',
        deco96: 'Ambient · 9.6 W/m',
        work144: 'Task / kitchen · 14.4 W/m',
        main192: 'Primary light · 19.2 W/m',
      },
      volts: {
        auto: 'Auto by length',
        v5: '5 V DC (USB / addressable)',
        v12: '12 V DC (driver)',
        v24: '24 V DC (driver)',
        v36: '36 V DC (driver)',
        v44: '44 V DC (driver)',
        v48: '48 V DC (driver)',
        v230Rect: '230 V AC with rectifier (1 m cut)',
        v230Direct: '230 V AC Direct / IC (10–25 cm cut)',
      },
      colors: {
        warm: 'Warm 2700K',
        neutral: 'Neutral 4000K',
        cold: 'Cool 6500K',
        rgb: 'RGB color',
      },
      places: {
        kitchen: 'Kitchen (IP44 / sink IP65)',
        bath: 'Bathroom (IP65)',
        room: 'Living room (IP20)',
        facade: 'Facade / outdoor (IP65–IP67)',
      },
      no: 'No',
      yes: 'Yes',
      previewTitle: 'Interactive preview',
      turnOn: 'Turn ON',
      turnOff: 'Turn OFF',
      brightness: 'Brightness',
      total: 'Total power',
      driver: 'Power supply (30% margin)',
      noDriver: 'No driver (direct 230 V AC)',
      current: 'Current',
      ip: 'IP Rating',
      recommendedCable: 'Recommended cable',
      dropEstimate: 'Estimated drop',
      shopTitle: 'Shopping list (REBT)',
      copyList: 'Copy list',
      copied: 'Shopping list copied to clipboard',
      copyFailed: 'Could not copy automatically — please copy manually',
      warnGood: 'Balanced configuration for voltage, driver margin and IP rating.',
      warnBath230: 'REBT ITC-BT-27: near water use SELV/MBTS (≤30 V DC, Zone 0 max 12 V AC) with the driver outside zones 0–2.',
      warnLong12: '12 V dims noticeably past 5 m — use 24 V or dual-end power injection.',
      warnLong5: '5 V is unsuitable for continuous runs past 3 m.',
      warnDimmer: 'Use an LED-compatible dimmer (PWM for DC or trailing-edge RC for dimmable 230 V AC).',
      warnMultiFeed: 'For this current and length, feed sections in parallel from the driver or inject power from both ends.',
      warnProfile: 'Above 10 W/m, an aluminum profile is required for heat dissipation.',
      warnHighPower: 'High wattage on a long run risks overheating — consider 9.6–14.4 W/m or splitting zones.',
      warnKitchenLow: '4.8 W/m is dim for kitchen worktops — 14.4 W/m is recommended.',
      warnShort24: 'For short runs under 2 m, both 12 V and 24 V work well.',
      warnInvalid: 'Check length (0.1–100 m), wattage (0.1–100 W/m) and cable length (0–500 m).',
      shopStrip: 'LED {type} {volt}, {wm} W/m, {ip} — {len} m ({total} W)',
      shopDriver: 'Driver {volt} V DC, {std} W ({amp} A), ≥30% margin',
      shopMains: 'Direct 230 V AC connection (30 mA RCD, sealed end cap)',
      shopProfile: 'Aluminum profile + opal diffuser — {len} m',
      shopCable: 'Cu cable {sec} mm² (est. drop {drop}%)',
      shopDimmer: 'PWM dimmer {volt} V DC rated ≥{amp} A',
    },
    rebt: {
      title: 'REBT Standards',
      lead: 'Key Spanish low-voltage regulation tables paired with an interactive bathroom safety zones diagram.',
      bathTitle: 'Interactive Bathroom Safety Zones (ITC-BT-27)',
      bathHint: 'Select a zone in the diagram to inspect voltage limits, IP rating and device rules.',
      zones: [
        {
          id: 'z0',
          name: 'Zone 0',
          limit: 'Max 12 V AC / 30 V DC SELV',
          ip: 'IPX7',
          detail: 'Inside the tub or shower basin. Switches and sockets are strictly prohibited.',
        },
        {
          id: 'z1',
          name: 'Zone 1',
          limit: 'SELV or fixed water heaters',
          ip: 'IPX4 (IPX5 if water jets)',
          detail: 'Above the tub or shower up to 2.25 m height. Only rated equipment allowed.',
        },
        {
          id: 'z2',
          name: 'Zone 2',
          limit: 'Class II / isolated shaver socket',
          ip: 'IPX4',
          detail: '60 cm around tub or shower edge. Standard 230 V sockets are prohibited.',
        },
        {
          id: 'out',
          name: 'Outside zones',
          limit: '230 V protected by 30 mA RCD',
          ip: 'Standard (IP20+)',
          detail: 'Beyond 60 cm from tub or shower edge. Standard switches and sockets permitted.',
        },
      ],
    },
    dict: {
      title: 'Electrician Dictionary',
      searchPlaceholder: 'Search UA / ES / EN terms...',
      details: 'Details',
      collapse: 'Collapse',
      empty: 'No dictionary terms match your search.',
    },
    feedback: {
      title: 'Message Developer',
      sub: 'Share an idea, report a bug or suggest a dictionary term. Your message is sent directly.',
      lblType: 'Topic',
      opt1: 'Feature idea or improvement',
      opt2: 'New dictionary term',
      opt3: 'Report a bug',
      lblMsg: 'Your message',
      placeholder: 'Write your suggestion or issue here...',
      send: 'Send Message',
      sending: 'Sending...',
      sent: 'Thank you! Your message has been sent.',
      error: 'Could not send right now. Check your connection and try again.',
      empty: 'Please enter a message first.',
      privacyNote: 'Messages are transmitted through the external Web3Forms service (api.web3forms.com).',
    },
  },
};

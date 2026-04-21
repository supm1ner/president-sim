import tkinter as tk
from tkinter import ttk, messagebox, simpledialog
import random
import pickle
import os
import time

# ------------------------------------------------------------
# Настройка стилей
# ------------------------------------------------------------
def setup_styles():
    style = ttk.Style()
    style.theme_use('clam')

    BG_COLOR = '#1a2b3c'
    FG_COLOR = '#ecf0f1'
    ACCENT_COLOR = '#f1c40f'
    BUTTON_COLOR = '#2c3e50'
    BUTTON_ACTIVE = '#34495e'

    style.configure('TNotebook', background=BG_COLOR, borderwidth=0)
    style.configure('TNotebook.Tab', background=BUTTON_COLOR, foreground=FG_COLOR,
                    padding=[10, 5], font=('Helvetica', 10, 'bold'))
    style.map('TNotebook.Tab', background=[('selected', ACCENT_COLOR)],
              foreground=[('selected', 'black')])

    style.configure('TFrame', background=BG_COLOR)
    style.configure('TLabel', background=BG_COLOR, foreground=FG_COLOR,
                    font=('Helvetica', 10))
    style.configure('TButton', background=BUTTON_COLOR, foreground=FG_COLOR,
                    borderwidth=0, focusthickness=0, font=('Helvetica', 10, 'bold'),
                    padding=6)
    style.map('TButton', background=[('active', BUTTON_ACTIVE), ('pressed', ACCENT_COLOR)],
              foreground=[('pressed', 'black')])

    style.configure('TLabelframe', background=BG_COLOR, foreground=FG_COLOR,
                    bordercolor=ACCENT_COLOR, lightcolor=ACCENT_COLOR, darkcolor=ACCENT_COLOR)
    style.configure('TLabelframe.Label', background=BG_COLOR, foreground=FG_COLOR,
                    font=('Helvetica', 10, 'bold'))

    return BG_COLOR, FG_COLOR, ACCENT_COLOR, BUTTON_COLOR

# ------------------------------------------------------------
# Классы данных
# ------------------------------------------------------------
class Law:
    def __init__(self, name, desc, eco_effect, app_effect, cost):
        self.name = name
        self.desc = desc
        self.economy_effect = eco_effect
        self.approval_effect = app_effect
        self.cost = cost

    def __str__(self):
        return f"{self.name} (💰{self.cost}) экон:{self.economy_effect:+} рейт:{self.approval_effect:+}"

class Minister:
    def __init__(self, name, post, loyalty, competence):
        self.name = name
        self.post = post
        self.loyalty = loyalty
        self.competence = competence

    def advise(self, situation):
        if self.competence > 70:
            return f"{self.post}: Действуйте уверенно, ситуация {situation}."
        elif self.competence > 40:
            return f"{self.post}: Ситуация {situation}, нужно обдумать."
        else:
            return f"{self.post}: Я не знаю, решайте сами."

    def __str__(self):
        return f"{self.post} {self.name} (лояльность:{self.loyalty}, компетенция:{self.competence})"

    def to_dict(self):
        return {'name': self.name, 'post': self.post, 'loyalty': self.loyalty, 'competence': self.competence}

    @classmethod
    def from_dict(cls, data):
        return cls(data['name'], data['post'], data['loyalty'], data['competence'])

class Enterprise:
    def __init__(self, name, cost, income, upkeep, description):
        self.name = name
        self.cost = cost
        self.income = income
        self.upkeep = upkeep
        self.description = description

    def __str__(self):
        return f"{self.name} (стр: {self.cost}, доход: {self.income}, обслуж: {self.upkeep})"

class Country:
    def __init__(self):
        self.economy = 50
        self.approval = 50
        self.treasury = 1000
        self.month = 1
        self.laws = []
        self.opposition_strength = 30
        self.enterprises = []

    def update_economy(self):
        change = random.randint(-3, 3)
        for law in self.laws:
            change += law.economy_effect
        self.economy = max(0, min(100, self.economy + change))

    def update_approval(self):
        base = (self.economy - 50) // 2
        change = base + random.randint(-5, 5)
        for law in self.laws:
            change += law.approval_effect
        self.approval = max(0, min(100, self.approval + change))

    def monthly_update(self, ministers):
        self.update_economy()
        self.update_approval()
        self.treasury -= 20 + len(self.laws) * 5
        total_income = 0
        total_upkeep = 0
        for e in self.enterprises:
            if ministers:
                avg_comp = sum(m.competence for m in ministers) / len(ministers)
                bonus = 1 + (avg_comp - 50) / 100
            else:
                bonus = 1.0
            income = int(e.income * bonus)
            upkeep = e.upkeep
            total_income += income
            total_upkeep += upkeep
        self.treasury += total_income
        self.treasury -= total_upkeep

        for m in ministers:
            if m.loyalty < 30 and random.random() < 0.2:
                loss = random.randint(50, 200)
                self.treasury -= loss

        if self.treasury < 0:
            self.treasury = 0
            self.economy = max(0, self.economy - 10)

    def to_dict(self):
        return {
            'economy': self.economy,
            'approval': self.approval,
            'treasury': self.treasury,
            'month': self.month,
            'laws': [law.name for law in self.laws],
            'opposition_strength': self.opposition_strength,
            'enterprises': [e.name for e in self.enterprises]
        }

    @classmethod
    def from_dict(cls, data, laws_pool, enterprises_pool):
        c = cls()
        c.economy = data['economy']
        c.approval = data['approval']
        c.treasury = data['treasury']
        c.month = data['month']
        c.opposition_strength = data['opposition_strength']
        law_dict = {law.name: law for law in laws_pool}
        c.laws = [law_dict[name] for name in data['laws'] if name in law_dict]
        ent_dict = {e.name: e for e in enterprises_pool}
        c.enterprises = [ent_dict[name] for name in data['enterprises'] if name in ent_dict]
        return c

# ------------------------------------------------------------
# Базы данных
# ------------------------------------------------------------
LAWS_POOL = [
    Law("Снижение налогов", "Уменьшить налоги для бизнеса", +5, +5, 100),
    Law("Повышение пенсий", "Увеличить выплаты пенсионерам", -2, +10, 200),
    Law("Военная реформа", "Укрепление армии", +3, -5, 150),
    Law("Экологический сбор", "Налог на выбросы", -3, -2, 50),
    Law("Образовательная программа", "Инвестиции в школы", +1, +8, 120),
    Law("Коррупционная амнистия", "Прощение коррупционерам", -5, -15, 0),
    Law("Поддержка малого бизнеса", "Гранты предпринимателям", +4, +6, 180),
    Law("Строительство дорог", "Инфраструктурный проект", +2, +4, 150),
    Law("Повышение зарплат бюджетникам", "Увеличение окладов", -1, +12, 250),
    Law("Жесткая антикоррупция", "Аресты чиновников", 0, +20, 100),
    Law("Либерализация визового режима", "Открытые границы", +2, -8, 50),
    Law("Протекционизм", "Защита местного производителя", +1, +2, 80),
    Law("Приватизация", "Продажа госактивов", +6, -10, 300),
    Law("Национализация", "Возврат в госсобственность", -3, +5, 200),
    Law("Цифровизация госуслуг", "Электронное правительство", +2, +7, 120),
    Law("Космическая программа", "Запуск спутников", 0, +15, 400),
    Law("Олимпиада в стране", "Спортивный праздник", -5, +25, 500),
    Law("Повышение налогов", "Увеличить налоги для богатых", +10, -20, 50),
    Law("Легализация марихуаны", "Мягкие наркотики", +8, -30, 10),
    Law("Сухой закон", "Запрет алкоголя", -5, -25, 20),
    Law("Миграционная реформа", "Упрощение въезда", +3, -10, 70),
    Law("Ядерная программа", "Разработка оружия", +2, -15, 500),
    Law("Вступление в союз", "Международный альянс", +4, +10, 300),
    Law("Выход из союза", "Изоляция", -2, -5, 100),
    Law("Господдержка IT", "Развитие технологий", +3, +5, 150),
    Law("Запрет пластика", "Экологическая инициатива", -1, +4, 80),
    Law("Медицинская реформа", "Бесплатная медицина", -2, +15, 300),
    Law("Повышение пошлин", "Защита рынка", +2, -3, 60),
    Law("Строительство АЭС", "Энергетика", +4, -5, 400),
    Law("Сокращение армии", "Мирные инициативы", -2, +8, 100),
    Law("Увеличение армии", "Милитаризация", +1, -3, 200),
    Law("Борьба с безработицей", "Создание рабочих мест", +3, +10, 220),
]

ENTERPRISES_POOL = [
    Enterprise("Маленькая ферма", 200, 30, 10, "Выращивает овощи, небольшой доход"),
    Enterprise("Завод", 500, 80, 30, "Производит товары, хороший доход"),
    Enterprise("АЭС", 1500, 300, 100, "Атомная электростанция, много энергии"),
    Enterprise("ГРЭС", 1200, 250, 80, "Государственная районная электростанция"),
    Enterprise("Шахта", 800, 150, 60, "Добыча угля"),
    Enterprise("Нефтяная вышка", 1000, 200, 70, "Добыча нефти"),
    Enterprise("Технопарк", 900, 180, 50, "IT-кластер"),
    Enterprise("Лесопилка", 300, 50, 15, "Переработка древесины"),
]

# ------------------------------------------------------------
# Слот-машина
# ------------------------------------------------------------
class SlotMachine:
    def __init__(self, parent, game_ref, bg_color, fg_color, accent_color):
        self.parent = parent
        self.game = game_ref
        self.bg_color = bg_color
        self.fg_color = fg_color
        self.accent_color = accent_color
        self.window = tk.Toplevel(parent)
        self.window.title("🎰 Слот-машина")
        self.window.geometry("450x350")
        self.window.resizable(False, False)
        self.window.configure(bg=bg_color)
        self.window.grab_set()

        self.bet = 50
        self.balance = game_ref.country.treasury

        self.symbols = ["🍒", "🍋", "🍊", "⭐", "💎", "🔔"]
        self.symbol_values = {
            "🍒": 2,
            "🍋": 3,
            "🍊": 4,
            "⭐": 10,
            "💎": 20,
            "🔔": 5
        }

        self.create_widgets()
        self.update_balance_display()

    def create_widgets(self):
        self.balance_label = tk.Label(self.window, text=f"Баланс: {self.balance} $",
                                      font=('Helvetica', 14, 'bold'),
                                      bg=self.bg_color, fg=self.accent_color)
        self.balance_label.pack(pady=10)

        self.reel_frame = tk.Frame(self.window, bg=self.bg_color)
        self.reel_frame.pack(pady=20)

        self.reel_labels = []
        for i in range(3):
            label = tk.Label(self.reel_frame, text="🍒", font=('Helvetica', 48),
                             width=2, relief='ridge', bd=3,
                             bg='white', fg='black')
            label.pack(side=tk.LEFT, padx=10)
            self.reel_labels.append(label)

        self.win_label = tk.Label(self.window, text="", font=('Helvetica', 14),
                                  bg=self.bg_color, fg='green')
        self.win_label.pack(pady=5)

        self.spin_button = tk.Button(self.window, text="🎲 Крутить",
                                     command=self.spin,
                                     font=('Helvetica', 12, 'bold'),
                                     bg=self.accent_color, fg='black',
                                     activebackground='#d4ac0d',
                                     width=15, height=2,
                                     relief='raised', bd=3)
        self.spin_button.pack(pady=10)

        bet_frame = tk.Frame(self.window, bg=self.bg_color)
        bet_frame.pack(pady=5)
        tk.Label(bet_frame, text="Ставка:", font=('Helvetica', 11),
                bg=self.bg_color, fg=self.fg_color).pack(side=tk.LEFT, padx=5)
        self.bet_var = tk.IntVar(value=self.bet)
        tk.Spinbox(bet_frame, from_=10, to=500, increment=10,
                  textvariable=self.bet_var, width=10,
                  font=('Helvetica', 11), bg='white').pack(side=tk.LEFT, padx=5)

    def update_balance_display(self):
        self.balance_label.config(text=f"Баланс: {self.balance} $")

    def spin(self):
        bet = self.bet_var.get()
        if bet > self.balance:
            messagebox.showerror("Ошибка", "Недостаточно средств!")
            return
        if bet > self.game.country.treasury:
            messagebox.showerror("Ошибка", "У страны недостаточно денег!")
            return

        self.balance -= bet
        self.game.country.treasury -= bet
        self.update_balance_display()
        self.game.update_display()

        for _ in range(10):
            for label in self.reel_labels:
                label.config(text=random.choice(self.symbols))
            self.window.update()
            time.sleep(0.05)

        result = [random.choice(self.symbols) for _ in range(3)]
        for i, label in enumerate(self.reel_labels):
            label.config(text=result[i])

        win = 0
        if result[0] == result[1] == result[2]:
            multiplier = self.symbol_values[result[0]]
            win = bet * multiplier
            self.game.log(f"🎉 ДЖЕКПОТ в слотах! Выигрыш: {win} $")
        elif result[0] == result[1] or result[1] == result[2] or result[0] == result[2]:
            win = bet * 2
            self.game.log(f"🎉 Выигрыш в слотах: {win} $")

        if win > 0:
            self.balance += win
            self.game.country.treasury += win
            self.win_label.config(text=f"ВЫИГРЫШ: {win} $", fg='#2ecc71')
        else:
            self.win_label.config(text="Повезёт в следующий раз", fg='#e74c3c')

        self.update_balance_display()
        self.game.update_display()

# ------------------------------------------------------------
# Мини-игра "Дебаты" (с правилами)
# ------------------------------------------------------------
class DebateGame:
    def __init__(self, parent, game_ref, bg_color, fg_color, accent_color):
        self.parent = parent
        self.game = game_ref
        self.bg_color = bg_color
        self.fg_color = fg_color
        self.accent_color = accent_color
        self.window = tk.Toplevel(parent)
        self.window.title("🗳️ ПРЕДВЫБОРНЫЕ ДЕБАТЫ")
        self.window.geometry("550x450")  # чуть больше для правил
        self.window.resizable(False, False)
        self.window.configure(bg=bg_color)
        self.window.grab_set()

        self.round = 0
        self.player_score = 0
        self.opponent_score = 0
        self.max_rounds = 3
        self.tactics = ["Логика", "Популизм", "Агрессия"]
        # Правила: Логика бьёт Агрессию, Агрессия бьёт Популизм, Популизм бьёт Логику
        self.rules = {
            ("Логика", "Агрессия"): "player",
            ("Агрессия", "Популизм"): "player",
            ("Популизм", "Логика"): "player",
            ("Агрессия", "Логика"): "opponent",
            ("Популизм", "Агрессия"): "opponent",
            ("Логика", "Популизм"): "opponent",
        }

        self.create_widgets()
        self.next_round()

    def create_widgets(self):
        self.title_label = tk.Label(self.window, text="Раунд 1 из 3",
                                     font=('Helvetica', 16, 'bold'),
                                     bg=self.bg_color, fg=self.accent_color)
        self.title_label.pack(pady=10)

        # Правила игры (понятная подсказка)
        rules_text = "📌 Правила: Логика 🧠 побеждает Агрессию ⚔️; Агрессия ⚔️ побеждает Популизм 🗣️; Популизм 🗣️ побеждает Логику 🧠."
        rules_label = tk.Label(self.window, text=rules_text,
                               font=('Helvetica', 10, 'italic'),
                               bg=self.bg_color, fg='lightblue',
                               wraplength=500, justify=tk.CENTER)
        rules_label.pack(pady=5)

        self.info_label = tk.Label(self.window, text="Выберите тактику:",
                                    font=('Helvetica', 12),
                                    bg=self.bg_color, fg=self.fg_color)
        self.info_label.pack(pady=5)

        self.button_frame = tk.Frame(self.window, bg=self.bg_color)
        self.button_frame.pack(pady=10)

        self.buttons = []
        for tactic in self.tactics:
            btn = tk.Button(self.button_frame, text=tactic,
                            command=lambda t=tactic: self.play_round(t),
                            font=('Helvetica', 12, 'bold'),
                            bg=self.accent_color, fg='black',
                            activebackground='#d4ac0d',
                            width=12, height=2,
                            relief='raised', bd=3)
            btn.pack(side=tk.LEFT, padx=10)
            self.buttons.append(btn)

        self.result_label = tk.Label(self.window, text="",
                                      font=('Helvetica', 12),
                                      bg=self.bg_color, fg='white')
        self.result_label.pack(pady=10)

        self.score_label = tk.Label(self.window, text="Счёт: Вы 0 - 0 Оппонент",
                                     font=('Helvetica', 12),
                                     bg=self.bg_color, fg=self.fg_color)
        self.score_label.pack(pady=5)

    def next_round(self):
        self.round += 1
        if self.round > self.max_rounds:
            self.end_game()
            return
        self.title_label.config(text=f"Раунд {self.round} из {self.max_rounds}")
        self.result_label.config(text="")
        for btn in self.buttons:
            btn.config(state=tk.NORMAL)

    def play_round(self, player_tactic):
        for btn in self.buttons:
            btn.config(state=tk.DISABLED)

        opponent_tactic = random.choice(self.tactics)
        result_text = f"Вы выбрали: {player_tactic}\nОппонент выбрал: {opponent_tactic}\n"

        if player_tactic == opponent_tactic:
            result_text += "Ничья в этом раунде!"
        else:
            winner = self.rules.get((player_tactic, opponent_tactic))
            if winner == "player":
                self.player_score += 1
                result_text += "Вы выиграли раунд!"
            else:
                self.opponent_score += 1
                result_text += "Оппонент выиграл раунд!"

        self.result_label.config(text=result_text)
        self.score_label.config(text=f"Счёт: Вы {self.player_score} - {self.opponent_score} Оппонент")

        self.window.after(1500, self.next_round)

    def end_game(self):
        self.title_label.config(text="ДЕБАТЫ ОКОНЧЕНЫ")
        self.info_label.config(text="")
        for btn in self.buttons:
            btn.pack_forget()

        if self.player_score > self.opponent_score:
            result_text = f"🎉 ВЫ ПОБЕДИЛИ В ДЕБАТАХ! ({self.player_score}-{self.opponent_score})\nВы переизбраны!"
            self.game.log("🗳️ Вы выиграли дебаты и переизбраны!")
            self.game.country.approval = min(100, self.game.country.approval + 5)
            victory = True
        else:
            result_text = f"😞 ВЫ ПРОИГРАЛИ ДЕБАТЫ... ({self.player_score}-{self.opponent_score})\nВы не переизбраны."
            self.game.log("❌ Вы проиграли дебаты и покидаете пост.")
            victory = False

        final_label = tk.Label(self.window, text=result_text,
                               font=('Helvetica', 14, 'bold'),
                               bg=self.bg_color, fg=self.accent_color if victory else 'red',
                               justify=tk.CENTER)
        final_label.pack(pady=20)

        close_btn = tk.Button(self.window, text="Закрыть",
                              command=self.close_and_continue(victory),
                              font=('Helvetica', 12, 'bold'),
                              bg=self.accent_color, fg='black',
                              activebackground='#d4ac0d',
                              width=10, height=2)
        close_btn.pack(pady=10)

    def close_and_continue(self, victory):
        def callback():
            self.window.destroy()
            if not victory:
                if os.path.exists("president_save.pkl"):
                    os.remove("president_save.pkl")
                self.game.game_over = True
                messagebox.showinfo("Игра окончена", "Вы проиграли выборы!")
                self.game.root.quit()
            else:
                self.game.update_display()
        return callback

# ------------------------------------------------------------
# Главное приложение
# ------------------------------------------------------------
class PresidentSimulatorApp:
    def __init__(self, root):
        self.root = root
        self.root.title("Симулятор Президента")
        self.root.geometry("1100x750")
        self.root.resizable(False, False)

        self.bg_color, self.fg_color, self.accent_color, self.btn_color = setup_styles()
        self.root.configure(bg=self.bg_color)

        self.country = Country()
        self.ministers = self.generate_ministers(5)
        self.game_over = False

        self.time_left = 90
        self.timer_running = True

        self.notebook = ttk.Notebook(root)
        self.notebook.pack(fill=tk.BOTH, expand=True, padx=10, pady=10)

        self.create_main_tab()
        self.create_laws_tab()
        self.create_enterprises_tab()
        self.create_ministers_tab()

        bottom_frame = tk.Frame(root, bg=self.bg_color)
        bottom_frame.pack(fill=tk.X, padx=10, pady=5)
        ttk.Button(bottom_frame, text="💾 Сохранить", command=self.save_game).pack(side=tk.LEFT, padx=5)
        ttk.Button(bottom_frame, text="📂 Загрузить", command=self.load_game).pack(side=tk.LEFT, padx=5)
        ttk.Button(bottom_frame, text="🚪 Выход", command=root.quit).pack(side=tk.RIGHT, padx=5)

        self.update_display()
        self.root.after(100, self.start_timer)

    def generate_ministers(self, count):
        posts = ["Премьер-министр", "Минфин", "Минобороны", "МИД", "МВД", "Минздрав", "Минобр", "Минэк"]
        names = ["Иванов", "Петров", "Сидоров", "Кузнецов", "Смирнов", "Михайлов", "Борисов", "Волков"]
        ministers = []
        for i in range(min(count, len(posts))):
            name = random.choice(names)
            post = posts[i]
            loyalty = random.randint(30, 90)
            competence = random.randint(30, 90)
            ministers.append(Minister(name, post, loyalty, competence))
        return ministers

    # --------------------------------------------------------
    # Создание вкладок
    # --------------------------------------------------------
    def create_main_tab(self):
        tab = ttk.Frame(self.notebook)
        self.notebook.add(tab, text="🏠 Главная")

        top_frame = tk.Frame(tab, bg=self.bg_color)
        top_frame.pack(fill=tk.X, padx=10, pady=10)

        metrics = [
            ("📅 Месяц", f"{self.country.month}"),
            ("💰 Казна", f"{self.country.treasury} $"),
            ("📈 Экономика", f"{self.country.economy}"),
            ("📊 Рейтинг", f"{self.country.approval}"),
            ("👥 Оппозиция", f"{self.country.opposition_strength}")
        ]
        self.metric_labels = {}
        for i, (name, value) in enumerate(metrics):
            frame = tk.Frame(top_frame, bg=self.accent_color, bd=2, relief='ridge')
            frame.grid(row=0, column=i, padx=5, pady=5, sticky='nsew')
            tk.Label(frame, text=name, font=('Helvetica', 10),
                    bg=self.accent_color, fg='black').pack(pady=(5,0))
            label = tk.Label(frame, text=value, font=('Helvetica', 14, 'bold'),
                            bg=self.accent_color, fg='black')
            label.pack(pady=(0,5))
            self.metric_labels[name] = label

        timer_frame = tk.Frame(top_frame, bg=self.accent_color, bd=2, relief='ridge')
        timer_frame.grid(row=0, column=5, padx=5, pady=5)
        tk.Label(timer_frame, text="⏳ До конца месяца", font=('Helvetica', 10),
                bg=self.accent_color, fg='black').pack(pady=(5,0))
        self.timer_label = tk.Label(timer_frame, text="1:30", font=('Helvetica', 14, 'bold'),
                                   bg=self.accent_color, fg='black')
        self.timer_label.pack(pady=(0,5))

        btn_frame = tk.Frame(tab, bg=self.bg_color)
        btn_frame.pack(pady=20)

        ttk.Button(btn_frame, text="⏩ Пропустить месяц", command=self.next_month).pack(side=tk.LEFT, padx=10)
        ttk.Button(btn_frame, text="💬 Спросить совета", command=self.consult_ministers).pack(side=tk.LEFT, padx=10)
        ttk.Button(btn_frame, text="🎰 Слот-машина", command=self.open_slot_machine).pack(side=tk.LEFT, padx=10)

        log_frame = tk.LabelFrame(tab, text="📋 Лог событий", bg=self.bg_color, fg=self.fg_color,
                                  font=('Helvetica', 10, 'bold'), bd=2, relief='ridge')
        log_frame.pack(fill=tk.BOTH, expand=True, padx=10, pady=10)

        self.log_text = tk.Text(log_frame, wrap=tk.WORD, height=12,
                                font=('Consolas', 9), bg='#2c3e50', fg='#ecf0f1',
                                insertbackground='white', bd=0)
        scrollbar = tk.Scrollbar(log_frame, command=self.log_text.yview,
                                 bg=self.accent_color)
        self.log_text.configure(yscrollcommand=scrollbar.set)
        self.log_text.pack(side=tk.LEFT, fill=tk.BOTH, expand=True)
        scrollbar.pack(side=tk.RIGHT, fill=tk.Y)

    def create_laws_tab(self):
        tab = ttk.Frame(self.notebook)
        self.notebook.add(tab, text="📜 Законы")

        list_frame = tk.LabelFrame(tab, text="Доступные законы",
                                   bg=self.bg_color, fg=self.fg_color,
                                   font=('Helvetica', 10, 'bold'),
                                   bd=2, relief='ridge')
        list_frame.pack(fill=tk.BOTH, expand=True, padx=10, pady=10)

        self.laws_listbox = tk.Listbox(list_frame, height=20,
                                        font=('Consolas', 9),
                                        bg='#2c3e50', fg='#ecf0f1',
                                        selectbackground=self.accent_color,
                                        selectforeground='black',
                                        bd=0, highlightthickness=0)
        scrollbar = tk.Scrollbar(list_frame, command=self.laws_listbox.yview,
                                 bg=self.accent_color)
        self.laws_listbox.configure(yscrollcommand=scrollbar.set)
        self.laws_listbox.pack(side=tk.LEFT, fill=tk.BOTH, expand=True)
        scrollbar.pack(side=tk.RIGHT, fill=tk.Y)

        for law in LAWS_POOL:
            self.laws_listbox.insert(tk.END, f"{law.name} (${law.cost}) | экон:{law.economy_effect:+} рейт:{law.approval_effect:+} | {law.desc}")

        btn_frame = tk.Frame(tab, bg=self.bg_color)
        btn_frame.pack(pady=10)
        ttk.Button(btn_frame, text="✅ Принять выбранный закон", command=self.adopt_law).pack()

    def create_enterprises_tab(self):
        tab = ttk.Frame(self.notebook)
        self.notebook.add(tab, text="🏭 Предприятия")

        avail_frame = tk.LabelFrame(tab, text="Доступные для строительства",
                                    bg=self.bg_color, fg=self.fg_color,
                                    font=('Helvetica', 10, 'bold'),
                                    bd=2, relief='ridge')
        avail_frame.pack(fill=tk.BOTH, expand=True, padx=10, pady=5)

        self.avail_listbox = tk.Listbox(avail_frame, height=8,
                                        font=('Consolas', 9),
                                        bg='#2c3e50', fg='#ecf0f1',
                                        selectbackground=self.accent_color,
                                        selectforeground='black',
                                        bd=0, highlightthickness=0)
        scroll_avail = tk.Scrollbar(avail_frame, command=self.avail_listbox.yview,
                                    bg=self.accent_color)
        self.avail_listbox.configure(yscrollcommand=scroll_avail.set)
        self.avail_listbox.pack(side=tk.LEFT, fill=tk.BOTH, expand=True)
        scroll_avail.pack(side=tk.RIGHT, fill=tk.Y)

        for e in ENTERPRISES_POOL:
            self.avail_listbox.insert(tk.END, f"{e.name} | стр: {e.cost} $, доход: +{e.income}, обслуж: -{e.upkeep} | {e.description}")

        tk.Button(avail_frame, text="🏗️ Построить выбранное", command=self.build_enterprise,
                 bg=self.accent_color, fg='black', font=('Helvetica', 10, 'bold'),
                 activebackground='#d4ac0d', bd=2, relief='raised').pack(pady=5)

        built_frame = tk.LabelFrame(tab, text="Построенные предприятия",
                                    bg=self.bg_color, fg=self.fg_color,
                                    font=('Helvetica', 10, 'bold'),
                                    bd=2, relief='ridge')
        built_frame.pack(fill=tk.BOTH, expand=True, padx=10, pady=5)

        self.built_listbox = tk.Listbox(built_frame, height=8,
                                        font=('Consolas', 9),
                                        bg='#2c3e50', fg='#ecf0f1',
                                        bd=0, highlightthickness=0)
        scroll_built = tk.Scrollbar(built_frame, command=self.built_listbox.yview,
                                    bg=self.accent_color)
        self.built_listbox.configure(yscrollcommand=scroll_built.set)
        self.built_listbox.pack(side=tk.LEFT, fill=tk.BOTH, expand=True)
        scroll_built.pack(side=tk.RIGHT, fill=tk.Y)

        self.update_built_enterprises()

    def create_ministers_tab(self):
        tab = ttk.Frame(self.notebook)
        self.notebook.add(tab, text="👥 Министры")

        list_frame = tk.LabelFrame(tab, text="Действующие министры",
                                   bg=self.bg_color, fg=self.fg_color,
                                   font=('Helvetica', 10, 'bold'),
                                   bd=2, relief='ridge')
        list_frame.pack(fill=tk.BOTH, expand=True, padx=10, pady=10)

        self.ministers_listbox = tk.Listbox(list_frame, height=15,
                                            font=('Consolas', 10),
                                            bg='#2c3e50', fg='#ecf0f1',
                                            selectbackground=self.accent_color,
                                            selectforeground='black',
                                            bd=0, highlightthickness=0)
        scroll_min = tk.Scrollbar(list_frame, command=self.ministers_listbox.yview,
                                  bg=self.accent_color)
        self.ministers_listbox.configure(yscrollcommand=scroll_min.set)
        self.ministers_listbox.pack(side=tk.LEFT, fill=tk.BOTH, expand=True)
        scroll_min.pack(side=tk.RIGHT, fill=tk.Y)

        self.update_ministers_list()

        btn_frame = tk.Frame(tab, bg=self.bg_color)
        btn_frame.pack(pady=10)
        ttk.Button(btn_frame, text="❌ Уволить выбранного", command=self.fire_minister).pack(side=tk.LEFT, padx=10)
        ttk.Button(btn_frame, text="➕ Нанять нового", command=self.hire_minister).pack(side=tk.LEFT, padx=10)

    # --------------------------------------------------------
    # Обновление элементов
    # --------------------------------------------------------
    def update_display(self):
        self.metric_labels["📅 Месяц"].config(text=f"{self.country.month}")
        self.metric_labels["💰 Казна"].config(text=f"{self.country.treasury} $")
        self.metric_labels["📈 Экономика"].config(text=f"{self.country.economy}")
        self.metric_labels["📊 Рейтинг"].config(text=f"{self.country.approval}")
        self.metric_labels["👥 Оппозиция"].config(text=f"{self.country.opposition_strength}")
        self.update_built_enterprises()
        self.update_ministers_list()

    def update_built_enterprises(self):
        self.built_listbox.delete(0, tk.END)
        for e in self.country.enterprises:
            self.built_listbox.insert(tk.END, f"{e.name} | доход: +{e.income}, обслуж: -{e.upkeep}")

    def update_ministers_list(self):
        self.ministers_listbox.delete(0, tk.END)
        for m in self.ministers:
            self.ministers_listbox.insert(tk.END, str(m))

    def log(self, msg):
        self.log_text.insert(tk.END, msg + "\n")
        self.log_text.see(tk.END)

    # --------------------------------------------------------
    # Таймер
    # --------------------------------------------------------
    def start_timer(self):
        self.update_timer()

    def update_timer(self):
        if self.game_over:
            return
        if not hasattr(self, 'timer_label'):
            self.root.after(1000, self.update_timer)
            return
        if self.timer_running:
            self.time_left -= 1
            mins = self.time_left // 60
            secs = self.time_left % 60
            self.timer_label.config(text=f"{mins}:{secs:02d}")
            if self.time_left <= 0:
                self.next_month()
                self.time_left = 90
        self.root.after(1000, self.update_timer)

    # --------------------------------------------------------
    # Игровые механики
    # --------------------------------------------------------
    def random_event(self):
        if random.random() < 0.4:
            events = [
                ("Урожайный год", "Экономика растёт", lambda: setattr(self.country, 'economy', min(100, self.country.economy+5))),
                ("Засуха", "Экономика падает", lambda: setattr(self.country, 'economy', max(0, self.country.economy-5))),
                ("Скандал", "Рейтинг снижается", lambda: setattr(self.country, 'approval', max(0, self.country.approval-5))),
                ("Спортивная победа", "Рейтинг растёт", lambda: setattr(self.country, 'approval', min(100, self.country.approval+5))),
                ("Инвестиции", "+100 в казну", lambda: setattr(self.country, 'treasury', self.country.treasury+100)),
                ("Коррупция", "Министры теряют лояльность", lambda: [setattr(m, 'loyalty', max(0, m.loyalty-10)) for m in self.ministers]),
                ("Техпрорыв", "Экономика +3", lambda: setattr(self.country, 'economy', min(100, self.country.economy+3))),
                ("Эпидемия", "Экономика -3, рейтинг -5", lambda: (setattr(self.country, 'economy', max(0, self.country.economy-3)), setattr(self.country, 'approval', max(0, self.country.approval-5)))),
                ("Теракт", "Рейтинг -10", lambda: setattr(self.country, 'approval', max(0, self.country.approval-10))),
                ("Месторождение", "Казна +200", lambda: setattr(self.country, 'treasury', self.country.treasury+200)),
                ("Забастовка", "Экономика -2, рейтинг -2", lambda: (setattr(self.country, 'economy', max(0, self.country.economy-2)), setattr(self.country, 'approval', max(0, self.country.approval-2)))),
                ("Успешные переговоры", "Рейтинг +5", lambda: setattr(self.country, 'approval', min(100, self.country.approval+5))),
                ("Министр в отставке", "Один министр уходит", self.random_minister_resign),
                ("Коррупционный скандал", "Лояльность всех падает", lambda: [setattr(m, 'loyalty', max(0, m.loyalty-15)) for m in self.ministers]),
            ]
            event = random.choice(events)
            self.log(f"🌍 {event[0]}: {event[1]}")
            event[2]()

    def random_minister_resign(self):
        if self.ministers:
            m = random.choice(self.ministers)
            self.ministers.remove(m)
            self.log(f"💼 Министр {m.name} ушёл в отставку.")

    def opposition_react(self, law):
        if law.approval_effect < 0:
            self.country.opposition_strength += 5
            self.log("🗣️ Оппозиция критикует закон!")
        else:
            self.country.opposition_strength -= 2
        self.country.opposition_strength = max(0, min(100, self.country.opposition_strength))

    def protest(self):
        if self.country.opposition_strength > 70 and random.random() < 0.3:
            self.log("🚨 МАСШТАБНЫЕ ПРОТЕСТЫ! Рейтинг и казна падают.")
            self.country.approval = max(0, self.country.approval - 10)
            self.country.treasury = max(0, self.country.treasury - 50)
            self.country.opposition_strength -= 20
        elif self.country.opposition_strength > 50 and random.random() < 0.1:
            self.log("📢 Небольшие митинги оппозиции. Рейтинг немного снижен.")
            self.country.approval = max(0, self.country.approval - 2)

    def month_end(self):
        self.country.monthly_update(self.ministers)
        self.protest()
        for m in self.ministers:
            if random.random() < 0.1:
                m.loyalty = max(0, m.loyalty - 2)
        self.country.month += 1

    def check_elections(self):
        if self.country.month % 12 == 0:
            self.log("\n🗳️  ПРЕДВЫБОРНЫЕ ДЕБАТЫ!")
            self.timer_running = False
            DebateGame(self.root, self, self.bg_color, self.fg_color, self.accent_color)

    def next_month(self):
        if self.game_over:
            return
        self.random_event()
        self.month_end()
        self.check_elections()
        self.update_display()
        self.time_left = 90
        self.timer_running = True

    def consult_ministers(self):
        if self.game_over:
            return
        situation = random.choice(["кризис", "стабильность", "рост"])
        self.log("\n💬 Советы министров:")
        for m in self.ministers:
            self.log(f"  • {m.advice(situation)}")

    def open_slot_machine(self):
        if self.game_over:
            return
        if self.country.treasury < 10:
            messagebox.showerror("Ошибка", "У страны недостаточно денег для игры!")
            return
        SlotMachine(self.root, self, self.bg_color, self.fg_color, self.accent_color)

    def adopt_law(self):
        if self.game_over:
            return
        selection = self.laws_listbox.curselection()
        if not selection:
            messagebox.showwarning("Предупреждение", "Выберите закон из списка")
            return
        law = LAWS_POOL[selection[0]]
        if self.country.treasury < law.cost:
            messagebox.showerror("Ошибка", "Недостаточно средств!")
            return
        self.country.treasury -= law.cost
        self.country.laws.append(law)
        self.country.economy = max(0, min(100, self.country.economy + law.economy_effect // 2))
        self.country.approval = max(0, min(100, self.country.approval + law.approval_effect // 2))
        self.log(f"✅ Принят закон: {law.name}")
        self.opposition_react(law)
        self.update_display()

    def build_enterprise(self):
        if self.game_over:
            return
        selection = self.avail_listbox.curselection()
        if not selection:
            messagebox.showwarning("Предупреждение", "Выберите предприятие для строительства")
            return
        ent = ENTERPRISES_POOL[selection[0]]
        if self.country.treasury < ent.cost:
            messagebox.showerror("Ошибка", "Недостаточно средств!")
            return
        self.country.treasury -= ent.cost
        self.country.enterprises.append(ent)
        self.log(f"🏭 Построено предприятие: {ent.name}")
        self.update_display()

    def fire_minister(self):
        if self.game_over:
            return
        selection = self.ministers_listbox.curselection()
        if not selection:
            messagebox.showwarning("Предупреждение", "Выберите министра для увольнения")
            return
        if self.country.treasury < 100:
            messagebox.showerror("Ошибка", "Недостаточно средств для увольнения (нужно 100$)!")
            return
        idx = selection[0]
        fired = self.ministers.pop(idx)
        self.country.treasury -= 100
        self.log(f"❌ Министр {fired.name} уволен. Лояльность остальных падает. Стоимость: 100$.")
        for m in self.ministers:
            m.loyalty = max(0, m.loyalty - 10)
        self.update_ministers_list()
        self.update_display()

    def hire_minister(self):
        if self.game_over:
            return
        if self.country.treasury < 200:
            messagebox.showerror("Ошибка", "Недостаточно средств для найма (нужно 200$)!")
            return
        name = random.choice(["Соколов", "Лебедев", "Козлов", "Новиков", "Морозов"])
        post = random.choice(["Минфин", "Минобороны", "Минздрав", "Минобр", "Минэк"])
        loyalty = random.randint(30, 80)
        competence = random.randint(40, 90)
        self.ministers.append(Minister(name, post, loyalty, competence))
        self.country.treasury -= 200
        self.log(f"✅ Назначен новый министр: {name} ({post}). Стоимость: 200$.")
        self.update_ministers_list()
        self.update_display()

    # --------------------------------------------------------
    # Сохранение / загрузка
    # --------------------------------------------------------
    def save_game(self):
        data = {
            'country': self.country.to_dict(),
            'ministers': [m.to_dict() for m in self.ministers],
        }
        try:
            with open("president_save.pkl", "wb") as f:
                pickle.dump(data, f)
            self.log("💾 Игра сохранена.")
        except Exception as e:
            messagebox.showerror("Ошибка", f"Не удалось сохранить: {e}")

    def load_game(self):
        try:
            with open("president_save.pkl", "rb") as f:
                data = pickle.load(f)
            self.country = Country.from_dict(data['country'], LAWS_POOL, ENTERPRISES_POOL)
            self.ministers = [Minister.from_dict(m) for m in data['ministers']]
            self.game_over = False
            self.log("📂 Игра загружена.")
            self.update_display()
            self.update_ministers_list()
            self.update_built_enterprises()
        except FileNotFoundError:
            messagebox.showerror("Ошибка", "Сохранение не найдено.")
        except Exception as e:
            messagebox.showerror("Ошибка", f"Не удалось загрузить: {e}")

# ------------------------------------------------------------
# Запуск
# ------------------------------------------------------------
if __name__ == "__main__":
    root = tk.Tk()
    app = PresidentSimulatorApp(root)
    root.mainloop()
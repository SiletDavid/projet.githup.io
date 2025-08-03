class BinomageSystem {
  constructor() {
    this.students = []
    this.pairings = []
    this.init()
  }

  init() {
    this.loadData()
    this.bindEvents()
    this.updateUI()
  }

  bindEvents() {
    // Formulaire d'inscription
    document.getElementById("studentForm").addEventListener("submit", (e) => {
      e.preventDefault()
      this.addStudent()
    })

    // Boutons d'action
    document.getElementById("createPairings").addEventListener("click", () => {
      this.createPairings()
    })

    document.getElementById("deleteAllPairings").addEventListener("click", () => {
      this.deleteAllPairings()
    })

    document.getElementById("deleteAllStudents").addEventListener("click", () => {
      this.deleteAllStudents()
    })
  }

  loadData() {
    const savedStudents = localStorage.getItem("binomage_students")
    const savedPairings = localStorage.getItem("binomage_pairings")

    if (savedStudents) {
      this.students = JSON.parse(savedStudents)
    }

    if (savedPairings) {
      this.pairings = JSON.parse(savedPairings)
    }
  }

  saveData() {
    localStorage.setItem("binomage_students", JSON.stringify(this.students))
    localStorage.setItem("binomage_pairings", JSON.stringify(this.pairings))
  }

  addStudent() {
    const nom = document.getElementById("nom").value.trim()
    const prenom = document.getElementById("prenom").value.trim()
    const filiere = document.getElementById("filiere").value.trim()
    const niveau = document.getElementById("niveau").value

    if (!nom || !prenom || !filiere || !niveau) {
      this.showMessage("Veuillez remplir tous les champs", "error")
      return
    }

    const newStudent = {
      id: Date.now().toString(),
      nom,
      prenom,
      filiere,
      niveau,
    }

    this.students.push(newStudent)
    this.saveData()
    this.clearForm()
    this.updateUI()
    this.showMessage("Étudiant ajouté avec succès!")
  }

  deleteStudent(id) {
    this.students = this.students.filter((student) => student.id !== id)
    this.pairings = this.pairings.filter((pairing) => pairing.student1.id !== id && pairing.student2.id !== id)
    this.saveData()
    this.updateUI()
    this.showMessage("Étudiant supprimé avec succès!")
  }

  deleteAllStudents() {
    if (confirm("Êtes-vous sûr de vouloir supprimer tous les étudiants ?")) {
      this.students = []
      this.pairings = []
      this.saveData()
      this.updateUI()
      this.showMessage("Tous les étudiants ont été supprimés!")
    }
  }

  deleteAllPairings() {
    if (confirm("Êtes-vous sûr de vouloir supprimer tous les jumelages ?")) {
      this.pairings = []
      this.saveData()
      this.updateUI()
      this.showMessage("Tous les jumelages ont été supprimés!")
    }
  }

  createPairings() {
    const newPairings = []
    const availableStudents = [...this.students]

    // Grouper les étudiants par filière
    const studentsByFiliere = {}
    availableStudents.forEach((student) => {
      if (!studentsByFiliere[student.filiere]) {
        studentsByFiliere[student.filiere] = []
      }
      studentsByFiliere[student.filiere].push(student)
    })

    // Pour chaque filière, créer des jumelages
    Object.keys(studentsByFiliere).forEach((filiere) => {
      const filiereStudents = studentsByFiliere[filiere]
      const used = new Set()

      for (let i = 0; i < filiereStudents.length; i++) {
        if (used.has(filiereStudents[i].id)) continue

        for (let j = i + 1; j < filiereStudents.length; j++) {
          if (used.has(filiereStudents[j].id)) continue

          const student1 = filiereStudents[i]
          const student2 = filiereStudents[j]

          // Vérifier que les niveaux sont différents
          if (student1.niveau !== student2.niveau) {
            newPairings.push({
              id: Date.now().toString() + Math.random(),
              student1,
              student2,
            })
            used.add(student1.id)
            used.add(student2.id)
            break
          }
        }
      }
    })

    this.pairings = newPairings
    this.saveData()
    this.updateUI()
    this.showMessage(`${newPairings.length} jumelage(s) créé(s)!`)
  }

  clearForm() {
    document.getElementById("nom").value = ""
    document.getElementById("prenom").value = ""
    document.getElementById("filiere").value = ""
    document.getElementById("niveau").value = ""
  }

  showMessage(text, type = "success") {
    const messageEl = document.getElementById("message")
    messageEl.textContent = text
    messageEl.className = `message ${type}`
    messageEl.classList.remove("hidden")

    setTimeout(() => {
      messageEl.classList.add("hidden")
    }, 3000)
  }

  updateUI() {
    this.updateStats()
    this.updateStudentsList()
    this.updatePairingsList()
    this.updateButtons()
  }

  updateStats() {
    document.getElementById("studentCount").textContent = this.students.length
    document.getElementById("pairingCount").textContent = this.pairings.length
  }

  updateStudentsList() {
    const studentsSection = document.getElementById("studentsSection")
    const studentsList = document.getElementById("studentsList")

    if (this.students.length === 0) {
      studentsSection.classList.add("hidden")
      return
    }

    studentsSection.classList.remove("hidden")

    // Grouper par filière
    const studentsByFiliere = {}
    this.students.forEach((student) => {
      if (!studentsByFiliere[student.filiere]) {
        studentsByFiliere[student.filiere] = []
      }
      studentsByFiliere[student.filiere].push(student)
    })

    let html = ""
    Object.entries(studentsByFiliere).forEach(([filiere, students]) => {
      html += `
                <div class="filiere-group">
                    <div class="filiere-title">${filiere} (${students.length})</div>
                    ${students
                      .map(
                        (student) => `
                        <div class="student-item">
                            <div class="student-info">
                                <div class="student-name">${student.prenom} ${student.nom}</div>
                                <div class="student-level">${student.niveau}</div>
                            </div>
                            <button class="btn btn-danger btn-small" onclick="binomageSystem.deleteStudent('${student.id}')">
                                <i class="fas fa-trash"></i>
                            </button>
                        </div>
                    `,
                      )
                      .join("")}
                </div>
            `
    })

    studentsList.innerHTML = html
  }

  updatePairingsList() {
    const pairingsSection = document.getElementById("pairingsSection")
    const pairingsList = document.getElementById("pairingsList")

    if (this.pairings.length === 0) {
      pairingsSection.classList.add("hidden")
      return
    }

    pairingsSection.classList.remove("hidden")

    const html = this.pairings
      .map(
        (pairing) => `
            <div class="pairing-item">
                <div class="pairing-filiere">Filière: ${pairing.student1.filiere}</div>
                <div class="pairing-students">
                    <div class="student-card">
                        <div class="student-name">${pairing.student1.prenom} ${pairing.student1.nom}</div>
                        <div class="student-level">${pairing.student1.niveau}</div>
                    </div>
                    <div class="pairing-arrow">↔</div>
                    <div class="student-card">
                        <div class="student-name">${pairing.student2.prenom} ${pairing.student2.nom}</div>
                        <div class="student-level">${pairing.student2.niveau}</div>
                    </div>
                </div>
            </div>
        `,
      )
      .join("")

    pairingsList.innerHTML = html
  }

  updateButtons() {
    const createPairingsBtn = document.getElementById("createPairings")
    const deleteAllPairingsBtn = document.getElementById("deleteAllPairings")
    const deleteAllStudentsBtn = document.getElementById("deleteAllStudents")

    createPairingsBtn.disabled = this.students.length < 2
    deleteAllPairingsBtn.disabled = this.pairings.length === 0
    deleteAllStudentsBtn.disabled = this.students.length === 0
  }
}

// Initialiser le système au chargement de la page
let binomageSystem
document.addEventListener("DOMContentLoaded", () => {
  binomageSystem = new BinomageSystem()
})

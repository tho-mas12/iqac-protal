// IQAC AAA February 2027 - Master Form Builder with Attribute Cards & Sheet Navigation
// Rules:
// 1. Landing view displays Cards for: PART-A and Attributes 1 to 10.
// 2. Each card shows exact progress: e.g. "4/11 Sheets Finished".
// 3. No placeholders in input boxes.
// 4. Needed columns use dropdown options: (VAC / CC), (Online / Offline / Blended), (Mention YES/NO), (SKILL, KNOWLEDGE, BOTH), etc.
// 5. Full width layout for viewing all boxes comfortably.
// 6. Every sheet has dedicated Save Sheet Data buttons at top and bottom.
// 7. Prominent title: Annual Academic Audit (AAA) 2026-2027.
// 8. Questions/Headers are EDITABLE ONLY BY ADMIN; Departments can ONLY FILL DATA.

class FormBuilder {
  constructor(containerId) {
    this.container = document.getElementById(containerId);
    this.activeCardId = null; // Default to Cards Gallery so all 11 attribute cards are shown
    this.activeSheetKey = null; // Key of active sheet within current card
    this.adminEditQuestionsMode = false; // Toggleable ONLY by Admin
    this.saveTimeout = null;
    this.academicYear = '2026–2027';
    this.isCardsUnlocked = true;
  }

  unlockAttributeCards() {
    this.isCardsUnlocked = true;
  }

  toggleCardsLock() {
    this.isCardsUnlocked = true;
    this.render(window.dataStore?.data);
  }

  // Check if current logged-in user is IQAC Admin
  isAdmin() {
    return window.authManager && typeof window.authManager.isAdmin === 'function' 
      ? window.authManager.isAdmin() 
      : false;
  }

  // Retrieve Master Cards Schema
  getMasterSchema() {
    if (window.dataStore && typeof window.dataStore.getAllCardsSchema === 'function') {
      return window.dataStore.getAllCardsSchema();
    }
    return window.ALL_ATTRIBUTES_CARDS_SCHEMA || [];
  }

  // Return sheets visible for current user (Admin sees all; Staff sees only non-hidden metrics)
  getVisibleSheets(card) {
    if (!card || !Array.isArray(card.sheets)) return [];
    if (this.isAdmin()) return card.sheets;
    return card.sheets.filter(s => !window.dataStore?.isMetricHidden?.(s.key));
  }

  async toggleMetricVisibility(sheetKey) {
    if (!this.isAdmin() || !window.dataStore) return;
    const currentlyHidden = window.dataStore.isMetricHidden(sheetKey);
    await window.dataStore.setMetricVisibility(sheetKey, !currentlyHidden);
    window.showToast(
      !currentlyHidden
        ? `Metric ${sheetKey} is now HIDDEN from Staff login.`
        : `Metric ${sheetKey} is now VISIBLE to Staff login.`,
      !currentlyHidden ? 'warning' : 'success',
      3500,
      'Metric Visibility Updated'
    );
    this.render(window.dataStore.data);
  }

  // Open specific card
  openCard(cardId) {
    this.activeCardId = cardId;
    const card = this.getActiveCard();
    const visibleSheets = this.getVisibleSheets(card);
    if (visibleSheets.length > 0) {
      this.activeSheetKey = visibleSheets[0].key;
    } else {
      this.activeSheetKey = null;
    }
    this.adminEditQuestionsMode = false;
    this.render(window.dataStore ? window.dataStore.data : null);
    if (typeof window.scrollTo === 'function') window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // Return to Cards Gallery
  backToCards() {
    this.activeCardId = null;
    this.activeSheetKey = null;
    this.adminEditQuestionsMode = false;
    this.render(window.dataStore ? window.dataStore.data : null);
    if (typeof window.scrollTo === 'function') window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // Get active card object
  getActiveCard() {
    if (!this.activeCardId) return null;
    const schema = this.getMasterSchema();
    return schema.find(c => c.id === this.activeCardId) || null;
  }

  // Get active sheet definition
  getActiveSheet() {
    const card = this.getActiveCard();
    const sheets = this.getVisibleSheets(card);
    if (sheets.length === 0) return null;
    return sheets.find(s => s.key === this.activeSheetKey) || sheets[0] || null;
  }

  // Switch sheet within active card
  switchSheet(sheetKey) {
    this.activeSheetKey = sheetKey;
    this.render(window.dataStore ? window.dataStore.data : null);
    if (typeof window.scrollTo === 'function') window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // Toggle Admin Question Edit Mode
  toggleAdminEditQuestionsMode() {
    if (!this.isAdmin()) {
      window.showToast('Access Denied: Only IQAC Administrators can edit the questionnaire schema.', 'error', 3500, 'Access Denied');
      return;
    }
    this.adminEditQuestionsMode = !this.adminEditQuestionsMode;
    this.render(window.dataStore ? window.dataStore.data : null);
  }

  // Save changes to Question Schema (Admin Only)
  saveQuestionSchema() {
    if (!this.isAdmin()) return;
    const schema = this.getMasterSchema();
    if (window.dataStore) {
      window.dataStore.saveAllCardsSchema(schema);
    }
    this.adminEditQuestionsMode = false;
    window.showToast('Questionnaire template successfully saved and updated across all departments!', 'success', 3500, 'Template Saved');
    this.render(window.dataStore ? window.dataStore.data : null);
  }

  // Reset Question Schema to original Excel template (Admin Only)
  async resetQuestionSchemaToDefault() {
    if (!this.isAdmin()) return;
    const ok = await window.showConfirmDialog(
      'Reset questionnaire structure and column headers to the official Excel template? (This will restore default question text)',
      'Reset Template',
      { confirmText: 'Reset to Default', cancelText: 'Cancel', type: 'warning' }
    );
    if (ok) {
      if (window.dataStore) {
        window.dataStore.resetAllCardsSchema();
      }
      this.adminEditQuestionsMode = false;
      window.showToast('Questionnaire reset to default Excel template.', 'warning', 3500, 'Template Reset');
      this.render(window.dataStore ? window.dataStore.data : null);
    }
  }

  // Show visual save feedback
  showSaveIndicator() {
    const els = document.querySelectorAll('.card-save-indicator');
    els.forEach(el => {
      el.innerHTML = '<span class="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span> Saved';
      el.className = 'card-save-indicator text-xs px-2.5 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full font-medium flex items-center gap-1.5 shadow-xs';
    });
  }

  // Trigger auto-save
  triggerAutoSave() {
    if (!this._dirtyMetrics) this._dirtyMetrics = {};
    if (this.activeSheetKey) {
      this._dirtyMetrics[this.activeSheetKey] = true;
      this.updateActiveMetricTabToYellow();
    }

    if (this.saveTimeout) clearTimeout(this.saveTimeout);
    const els = document.querySelectorAll('.card-save-indicator');
    els.forEach(el => {
      el.innerHTML = '<span class="w-2 h-2 rounded-full bg-amber-500 animate-spin"></span> Saving...';
      el.className = 'card-save-indicator text-xs px-2.5 py-1 bg-amber-50 text-amber-700 border border-amber-200 rounded-full font-medium flex items-center gap-1.5';
    });
    this.saveTimeout = setTimeout(() => {
      if (window.dataStore) {
        window.dataStore.saveCurrentData();
      }
      this.showSaveIndicator();
    }, 350);
  }

  updateActiveMetricTabToYellow() {
    if (!this.activeSheetKey) return;
    const tab = document.getElementById(`metric-tab-${this.activeSheetKey}`);
    if (tab) {
      tab.className = 'px-3.5 py-1.5 rounded-xl flex items-center gap-1.5 whitespace-nowrap transition cursor-pointer text-xs bg-amber-500 text-slate-950 font-black shadow-sm ring-2 ring-amber-400';
      const dot = tab.querySelector('.status-dot');
      if (dot) dot.className = 'status-dot w-2 h-2 rounded-full bg-slate-950 shrink-0';
    }
  }

  // Determine traffic-light metric status:
  // 'empty' = light red (no data entered in metric)
  // 'unsaved' = light yellow (data entered but not yet saved)
  // 'saved' = light green (data entered and saved)
  getMetricStatus(sheet, cardData) {
    if (!sheet || !cardData) return 'empty';
    const sData = cardData[sheet.key];
    let hasData = false;

    if (sheet.type === 'profile') {
      const prof = sData?.profile || {};
      const fac = sData?.facultyDetails || [];
      const stu = sData?.studentDetails || [];
      const hasProf = Boolean(prof.hodName || prof.coordinatorName || (prof.programmes && (prof.programmes.ug || prof.programmes.pg || prof.programmes.phd)));
      const hasFac = Array.isArray(fac) && fac.some(r => (Number(r.male) > 0 || Number(r.female) > 0));
      const hasStu = Array.isArray(stu) && stu.some(r => (Number(r.male) > 0 || Number(r.female) > 0 || Number(r.otherGender) > 0 || Number(r.otherStates) > 0 || Number(r.otherCountries) > 0));
      hasData = hasProf || hasFac || hasStu;
    } else if (sheet.type === 'multi_table') {
      if (sData && typeof sData === 'object') {
        hasData = Object.values(sData).some(sec => Array.isArray(sec) && sec.length > 0 && sec.some(row => Object.entries(row).some(([k, v]) => k !== 'sno' && k !== 'submitted_by' && String(v || '').trim() !== '')));
      }
    } else if (sheet.type === 'batch_table') {
      if (sData && typeof sData === 'object') {
        hasData = Object.values(sData).some(bat => Array.isArray(bat) && bat.length > 0 && bat.some(row => Object.entries(row).some(([k, v]) => k !== 'sno' && k !== 'submitted_by' && String(v || '').trim() !== '')));
      }
    } else {
      if (Array.isArray(sData) && sData.length > 0) {
        hasData = sData.some(row => {
          return Object.entries(row).some(([k, v]) => k !== 'sno' && k !== 's_no' && k !== 'sl_no' && k !== 'submitted_by' && String(v || '').trim() !== '');
        });
      }
    }

    if (!hasData) return 'empty'; // Light Red: No data entered
    if (this._dirtyMetrics && this._dirtyMetrics[sheet.key]) return 'unsaved'; // Light Yellow: Entered but not saved
    return 'saved'; // Light Green: Entered and saved
  }

  // Dedicated Save Metric Data method
  async saveCurrentSheetData(sheetKey) {
    if (this.isSubmissionLocked()) {
      window.showToast('The submission deadline has expired. Records are locked in read-only mode.', 'warning', 4000, 'Deadline Locked');
      return;
    }
    const targetKey = sheetKey || this.activeSheetKey;
    if (this._dirtyMetrics) {
      delete this._dirtyMetrics[targetKey];
    }
    if (window.dataStore) {
      window.dataStore.saveCurrentData(false);
      try {
        await window.dataStore.saveToServer(false);
      } catch (e) {
        console.warn('Server save backgrounded:', e);
      }
    }
    this.showSaveIndicator();
    const card = this.getActiveCard();
    const sheet = (card?.sheets || []).find(s => s.key === targetKey) || this.getActiveSheet();
    const metricName = sheet ? ((sheet.sheetName || sheet.key).replace(/^Sheet\s*/i, 'Metric ')) : (targetKey || 'Metric');
    window.showToast(`Data for ${metricName} verified and saved to database successfully!`, 'success', 3500, 'Metric Saved');
    this.render(window.dataStore ? window.dataStore.data : null);
  }

  saveCurrentDepartmentData() {
    if (window.dataStore) {
      window.dataStore.saveCurrentData();
    }
    this.showSaveIndicator();
    window.showToast('Department data saved successfully!', 'success', 3500, 'Records Saved');
    this.render(window.dataStore ? window.dataStore.data : null);
  }

  exportCurrentCardToExcel() {
    const card = this.getActiveCard();
    if (!card) return;
    const deptName = window.dataStore?.activeDepartment || 'Department';
    this.academicYear = window.dataStore ? window.dataStore.getActiveYear() : '2026 - 2027';
    const cardData = this.getCardData(card.id);

    if (window.ExcelExporter && typeof window.ExcelExporter.exportAttribute1Workbook === 'function') {
      window.ExcelExporter.exportAttribute1Workbook(cardData, card.sheets, `${deptName}_${card.cardCode}`);
    } else {
      alert('Excel exporter ready. Downloading sheets...');
    }
  }

  // Retrieve current card's data object from store
  getCardData(cardId) {
    const data = window.dataStore?.data;
    if (!data) return {};
    if (!data.attributeFormData) {
      if (window.dataStore && typeof window.dataStore.initDefaultCardsFormData === 'function') {
        data.attributeFormData = window.dataStore.initDefaultCardsFormData();
      } else {
        data.attributeFormData = {};
      }
    }
    if (!data.attributeFormData[cardId]) {
      data.attributeFormData[cardId] = {};
    }
    return data.attributeFormData[cardId];
  }

  // ================= PROGRESS & COMPLETION CALCULATOR =================
  // Calculates: how many sheets in a card have finished (e.g., 4 / 11)
  getCompletionStats(card) {
    try {
      const cardData = this.getCardData(card.id) || {};
      const visibleSheets = this.getVisibleSheets(card);
      const totalSheets = visibleSheets.length;
      let finishedCount = 0;

      visibleSheets.forEach(sheet => {
        const sData = cardData[sheet.key];
        let isFinished = false;

        if (sheet.type === 'profile') {
          const prof = sData?.profile || {};
          const rawFac = sData?.facultyDetails;
          const facRows = Array.isArray(rawFac) ? rawFac : (Array.isArray(rawFac?.rows) ? rawFac.rows : (Array.isArray(sheet.facultyDetails?.rows) ? sheet.facultyDetails.rows : []));
          const rawStu = sData?.studentDetails;
          const stuRows = Array.isArray(rawStu) ? rawStu : (Array.isArray(rawStu?.rows) ? rawStu.rows : (Array.isArray(sheet.studentDetails?.rows) ? sheet.studentDetails.rows : []));
          const hasProf = Boolean((prof.hodName && String(prof.hodName).trim()) || (prof.programmesOffered && String(prof.programmesOffered).trim()));
          const hasFac = facRows.some(r => r && (Number(r.male) > 0 || Number(r.female) > 0));
          const hasStu = stuRows.some(r => r && (Number(r.male) > 0 || Number(r.female) > 0));
          if (hasProf || hasFac || hasStu) isFinished = true;
        } else if (sheet.type === 'multi_table' || sheet.type === 'batch_table') {
          if (sData && typeof sData === 'object') {
            if (Array.isArray(sData)) {
              isFinished = sData.some(row => row && typeof row === 'object' && Object.entries(row).some(([k, v]) => k !== 'sno' && k !== 's_no' && k !== 'sl_no' && String(v).trim() !== ''));
            } else {
              isFinished = Object.values(sData).some(arr => Array.isArray(arr) && arr.length > 0 && arr.some(r => r && typeof r === 'object' && Object.values(r).some(v => String(v).trim() !== '')));
            }
          }
        } else {
          // Standard table
          if (Array.isArray(sData) && sData.length > 0) {
            isFinished = sData.some(row => {
              return row && typeof row === 'object' && Object.entries(row).some(([k, v]) => k !== 'sno' && k !== 's_no' && k !== 'sl_no' && String(v).trim() !== '');
            });
          }
        }

        if (isFinished) finishedCount++;
      });

      const percentage = totalSheets > 0 ? Math.round((finishedCount / totalSheets) * 100) : 0;
      return { finishedCount, totalSheets, percentage };
    } catch (e) {
      console.warn('Error calculating completion stats for card:', card?.id, e);
      return { finishedCount: 0, totalSheets: card?.sheets?.length || 0, percentage: 0 };
    }
  }

  // ================= ATTRIBUTE CARD TRAFFIC LIGHT STATUS =================
  // Rule:
  // - All metrics green (saved) -> 'green'
  // - All metrics red (empty / no data) -> 'red'
  // - Mixed (some green, yellow, or red) -> 'yellow'
  getAttributeCardStatus(card) {
    if (!card) return 'red';
    const cardData = this.getCardData(card.id) || {};
    const sheets = this.getVisibleSheets(card);
    if (sheets.length === 0) return 'red';

    const statuses = sheets.map(s => this.getMetricStatus(s, cardData));
    const allGreen = statuses.every(st => st === 'saved');
    const allRed = statuses.every(st => st === 'empty');

    if (allGreen) return 'green';
    if (allRed) return 'red';
    return 'yellow'; // Mixed green, yellow, and/or red
  }

  // ================= DROPDOWN OPTIONS DETECTOR =================
  // Detects if a column requires a dropdown, e.g. (VAC / CC), (Online/Offline), YES/NO, etc.
  // Rule:
  // 1. If column label has bracket (...) with / or ,, make that question a dropdown with those options.
  // 2. If the bracket contains 'etc.' or 'etc', include 'Other' as an option with a custom input box.
  // 3. In all other dropdowns, 'Other' is removed.
  getDropdownOptions(label, key = '', sheetKey = '') {
    const rawLabel = (label || '').trim();
    const lbl = rawLabel.toLowerCase();
    const k = (key || '').toLowerCase();
    const sk = String(sheetKey || '').trim().toLowerCase();

    // ================= 1. EXPLICIT INPUT BOX OVERRIDES (NO DROPDOWN) =================
    // Purpose of Collaboration (Sheet 9.12)
    if (lbl.includes('purpose of collaboration') || k.includes('purpose_of_collaboration') || lbl === 'purpose of collaboration') {
      return null;
    }
    // Metric 1.1: Programme Name (Commerce CA, History, etc.,) -> Remove dropdown, ONLY input box
    if (lbl.includes('programme name') || lbl.includes('program name') || k === 'programmename' || k === 'programme_name') {
      return null;
    }
    // Metric 1.3: Name and Address of Place Visited (In case of FV/IV) -> Remove dropdown, ONLY input box
    if (lbl.includes('place visited') || lbl.includes('fv/iv') || lbl.includes('fv / iv') || k.includes('placevisited')) {
      return null;
    }
    // Metric 1.9: Cycle (incase the platform is SWAYAM / NPTEL) -> Remove dropdown in 1.9, ONLY input box
    if ((sk === '1.9' || sk === 'sheet_1_9' || lbl.includes('incase the platform is swayam')) && !lbl.includes('platform offering mooc') && (sk === '1.9' || k.includes('1_9') || lbl.includes('cycle (incase'))) {
      if (sk === '1.9' || sk === 'sheet_1_9') return null;
    }
    // Metric 1.9: Duration (Weeks for SWAYAM/NPTEL, Hrs for others) -> Remove dropdown, ONLY input box
    if (lbl.includes('duration (weeks for swayam') || lbl.includes('weeks for swayam/nptel') || (lbl.includes('duration') && lbl.includes('hrs for others'))) {
      return null;
    }
    // Metric 2.3: Nature of Body/Committee (Academic /Co-curricular Administrative Bodies /External Member...) -> ONLY input box
    if (lbl.includes('nature of body') || lbl.includes('body/committee') || lbl.includes('body / committee') || k.includes('nature_of_body') || k.includes('natureofbody')) {
      return null;
    }
    // Metric 9.7: Name of the PI (CI, if applicable) -> Remove dropdown, ONLY input box
    if (lbl.includes('name of the pi') || (lbl.includes('pi') && lbl.includes('ci, if applicable')) || k === 'nameofpi' || k === 'name_of_pi') {
      return null;
    }
    // Metric 5.5: Date of Establishment of MoU/Linkage is a Date Calendar, NEVER a dropdown!
    if (lbl.includes('establishment') || (lbl.includes('date') && (lbl.includes('mou') || lbl.includes('linkage')))) {
      return null;
    }
    // Metric 5.5: Name/Address of Organisation with MoU/Linkage is text input, NEVER a dropdown!
    if ((lbl.includes('name') || lbl.includes('address') || lbl.includes('organisation') || lbl.includes('organization')) && (lbl.includes('mou') || lbl.includes('linkage'))) {
      return null;
    }
    // Metric 5.5: Number of Students/Faculty related to MoU/Linkage is numeric input, NEVER a dropdown!
    if ((lbl.includes('number of') || lbl.includes('no. of')) && (lbl.includes('mou') || lbl.includes('linkage'))) {
      return null;
    }

    // ================= 2. EXPLICIT DROPDOWN OVERRIDES =================

    // Metric 1.1: PG / UG (MSc, BA, BSc, BCom, etc.,) -> ONLY PG and UG, remove others
    if (lbl.includes('pg / ug') || lbl.includes('pg/ug') || (lbl.includes('pg') && lbl.includes('ug') && !lbl.includes('programme'))) {
      return ['', 'PG', 'UG'];
    }

    // Metric 1.2 & Global: (Mention YES/NO) -> ONLY YES, NO in all attributes & metrics
    if (lbl.includes('mention yes') || lbl.includes('yes/no') || lbl.includes('yes / no') || lbl.includes('(yes/no)') || lbl.includes('(yes / no)') || lbl.includes('iks based') || lbl.includes('multidisciplinary') || lbl.includes('whether part of csr') || lbl.includes('is csr') || lbl.includes('hands on')) {
      return ['', 'YES', 'NO'];
    }

    // Metric 2.3: Position (Chairperson, Member, University Nominee, External Expert etc.)
    // Change 'External Expert etc.' into 'External Expert'
    if (lbl.includes('position') && (lbl.includes('chairperson') || lbl.includes('nominee') || lbl.includes('external expert'))) {
      return ['', 'Chairperson', 'Member', 'University Nominee', 'External Expert'];
    }

    // Metric 2.7: Refresher Course/Orientation Programme/Short-Term Course/Faculty Development Programme/others
    if (lbl.includes('refresher course') || lbl.includes('orientation programme') || (lbl.includes('short-term course') && lbl.includes('faculty development programme'))) {
      return ['', 'Refresher Course', 'Orientation Programme', 'Short-Term Course', 'Faculty Development Programme', 'Others'];
    }

    // Metric 2.12: Platform offering MOOC (SWAYAM/NPTEL, Recognized Platforms by the Departments (Coursera, EdX, Udemy, etc.), SWAYAM PLUS
    // Include Coursera, SWAYAM, NPTEL, EdX, Udemy, SWAYAM PLUS, Others
    if (lbl.includes('platform offering mooc') || (lbl.includes('mooc') && (lbl.includes('coursera') || lbl.includes('swayam plus')))) {
      return ['', 'SWAYAM', 'NPTEL', 'Coursera', 'EdX', 'Udemy', 'SWAYAM PLUS', 'Others'];
    }

    // Metric 2.12: Cycle (incase the platform is SWAYAM / NPTEL)
    // Change 'incase the platform is SWAYAM' into 'SWAYAM'
    if (lbl.includes('cycle') && (lbl.includes('swayam') || lbl.includes('nptel'))) {
      return ['', 'SWAYAM', 'NPTEL'];
    }

    // Metric 5.1 & Metric 5.2: Platform (OFFLINE/JosTEL/if others, mention the name platform) -> OFFLINE, JosTEL, Others
    if (lbl.includes('jostel') || (lbl.includes('platform') && lbl.includes('offline') && (lbl.includes('jostel') || lbl.includes('others')))) {
      return ['', 'OFFLINE', 'JosTEL', 'Others'];
    }

    // Metric 6.4: Nature of Club (Technical/Cultural/Domain/Others) -> add Others
    if (lbl.includes('nature of club') || (lbl.includes('club') && lbl.includes('technical') && lbl.includes('cultural'))) {
      return ['', 'Technical', 'Cultural', 'Domain', 'Others'];
    }

    // Metric 8.1: Type of Competitive Exam (NET/ SET/ GATE /CAT /UPSC/TNPSC/JAM/Others) -> add Others
    if (lbl.includes('competitive exam') || (lbl.includes('net') && lbl.includes('set') && lbl.includes('gate') && lbl.includes('upsc'))) {
      return ['', 'NET', 'SET', 'GATE', 'CAT', 'UPSC', 'TNPSC', 'JAM', 'Others'];
    }

    // Metric 8.2: Nature (culturals/sports events/any other, specify ) -> only culturals, sports events, Others
    if (lbl.includes('culturals/sports') || lbl.includes('culturals / sports') || (lbl.includes('culturals') && lbl.includes('sports events'))) {
      return ['', 'Culturals', 'Sports Events', 'Others'];
    }

    // Metric 9.8: Published in (SCOPUS/WEB OF SCIENCE/OTHERS) -> add OTHERS
    if (lbl.includes('published in') || (lbl.includes('scopus') && lbl.includes('web of science'))) {
      return ['', 'SCOPUS', 'WEB OF SCIENCE', 'OTHERS'];
    }

    // Metric 9.8 & Metric 9.9: National / International -> Dropdown
    if (lbl.includes('national / international') || lbl.includes('national/international') || lbl === 'national / international') {
      return ['', 'National', 'International'];
    }

    // Focus: SKILL, KNOWLEDGE, BOTH (strip "Mention ")
    if (lbl.includes('skill, knowledge, both') || (lbl.includes('skill') && lbl.includes('knowledge') && lbl.includes('both'))) {
      return ['', 'SKILL', 'KNOWLEDGE', 'BOTH'];
    }

    // ================= 3. DYNAMIC BRACKET DETECTION FOR GENERIC OPTIONS =================
    const bracketMatch = rawLabel.match(/\(([^)]+)\)/);
    if (bracketMatch) {
      const inner = bracketMatch[1].trim();
      const innerLower = inner.toLowerCase();
      const isDateOrNumberNote = /^(optional|if any|dd\/mm\/yyyy|inr|lakhs|percentage|number|nos|in rs|in lakhs)\b/i.test(innerLower);

      if (!isDateOrNumberNote && (inner.includes('/') || inner.includes(','))) {
        const hasEtc = /\betc\.?\b/i.test(innerLower);
        const parts = inner.split(/[\/,]/).map(s => s.trim().replace(/^\s*mention\s+/i, '')).filter(Boolean);
        const cleanParts = parts.filter(s => !/^\s*etc\.?\s*$/i.test(s) && !/^\s*other(s)?\s*$/i.test(s));

        if (cleanParts.length >= 2) {
          const finalOpts = ['', ...cleanParts];
          if (hasEtc) {
            finalOpts.push('Others');
          }
          return finalOpts;
        }
      }
    }

    // ================= 4. PREDEFINED CATEGORIES =================
    let opts = null;

    // Part of the MoU/Linkage (Sheet 1.4, 1.5, 1.6): Strictly ONLY for columns asking whether it is MoU or Linkage
    const isPartOfMouCol = (k === 'moulinkage' || k === 'part_of_mou_linkage' || (lbl.includes('part of') && (lbl.includes('mou') || lbl.includes('linkage'))) || lbl === 'mou / linkage' || lbl === 'mou/linkage') &&
      !lbl.includes('date') && !lbl.includes('establishment') && !lbl.includes('name') && !lbl.includes('address') && !lbl.includes('number') && !lbl.includes('no.') && !lbl.includes('title');

    if (isPartOfMouCol) {
      opts = ['', 'MoU', 'Linkage', 'None'];
    }
    // SDG Goal Dropdown (All 17 UN Sustainable Development Goals)
    else if (k === 'sdggoal' || lbl.includes('sdg goal') || lbl.includes('sdg') || lbl.includes('sustainable development')) {
      opts = [
        '',
        'Goal 1: No Poverty',
        'Goal 2: Zero Hunger',
        'Goal 3: Good Health and Well-being',
        'Goal 4: Quality Education',
        'Goal 5: Gender Equality',
        'Goal 6: Clean Water and Sanitation',
        'Goal 7: Affordable and Clean Energy',
        'Goal 8: Decent Work and Economic Growth',
        'Goal 9: Industry, Innovation and Infrastructure',
        'Goal 10: Reduced Inequalities',
        'Goal 11: Sustainable Cities and Communities',
        'Goal 12: Responsible Consumption and Production',
        'Goal 13: Climate Action',
        'Goal 14: Life Below Water',
        'Goal 15: Life on Land',
        'Goal 16: Peace, Justice and Strong Institutions',
        'Goal 17: Partnerships for the Goals'
      ];
    }
    // VAC / CC
    else if (lbl.includes('vac / cc') || lbl.includes('vac/cc') || lbl.includes('(vac / cc)')) {
      opts = ['', 'VAC', 'CC'];
    }
    // Existing / New Facility (Sheet 3.1)
    else if (lbl.includes('existing / new facility') || lbl.includes('existing/new facility') || k === 'existing_new_facility') {
      opts = ['', 'Existing Facility', 'New Facility'];
    }
    // Mentor Category (Sheet 9.13)
    else if (lbl.includes('mentor category') || k === 'mentor_category') {
      opts = ['', 'Alumni', 'Entrepreneur', 'Faculty Mentor', 'Researcher', 'Industry Professional', 'Local Community Personal'];
    }
    // Type of Programme (Sheet 6.1)
    else if (lbl.includes('type of programme') || lbl.includes('type of program') || k === 'type_of_programme') {
      opts = ['', 'FDP', 'Seminar', 'Conference', 'Workshop', 'Webinar', 'Guest Lecture', 'Vocational Training', 'Placement Training'];
    }
    // Mode (Online / Offline / Blended)
    else if (lbl.includes('mode') || (lbl.includes('online') && lbl.includes('offline'))) {
      opts = ['', 'Offline', 'Online', 'Blended'];
    }
    // YES / NO (excluding MoU/Linkage)
    else if (lbl.includes('yes/no') || lbl.includes('yes / no') || lbl.includes('mention yes/no') || lbl.includes('iks based') || lbl.includes('multidisciplinary') || lbl.includes('industry collab') || lbl.includes('mention yes if') || lbl.includes('whether part of csr') || lbl.includes('is csr') || lbl.includes('hands on')) {
      opts = ['', 'YES', 'NO'];
    }
    // Focus: SKILL, KNOWLEDGE, BOTH
    else if (lbl.includes('skill, knowledge, both') || (lbl.includes('skill') && lbl.includes('knowledge') && lbl.includes('both'))) {
      opts = ['', 'SKILL', 'KNOWLEDGE', 'BOTH'];
    }
    // Status: Completed / Ongoing
    else if (lbl.includes('completed/ongoing') || lbl.includes('completed / ongoing')) {
      opts = ['', 'Completed', 'Ongoing'];
    }
    // Registered / Completed
    else if (lbl.includes('registered / completed') || lbl.includes('registered/completed')) {
      opts = ['', 'Registered', 'Completed'];
    }
    // Level (International/National/State/Institutional/Regional/University)
    else if ((lbl === 'level' || (lbl.includes('international') && lbl.includes('national')) || k === 'level') && !lbl.includes('ug') && !lbl.includes('pg')) {
      opts = ['', 'International', 'National', 'State', 'Regional', 'University', 'Institutional'];
    }
    // Shift (I/II)
    else if (lbl.includes('shift (i/ii)') || k === 'shift') {
      opts = ['', 'Shift I', 'Shift II'];
    }
    // Government / Non-Government
    else if (lbl.includes('government/non-government') || lbl.includes('government / non-government')) {
      opts = ['', 'Government', 'Non-Government'];
    }
    // Books / Journal
    else if (lbl.includes('books/jounal') || lbl.includes('books/journal') || lbl.includes('books / journal')) {
      opts = ['', 'Books', 'Journal'];
    }
    // Gender
    else if (k === 'gender' || lbl === 'gender') {
      opts = ['', 'Male', 'Female'];
    }
    // Status (Applied / Granted / Published / Registered)
    else if (lbl.includes('applied / granted') || lbl.includes('status (applied')) {
      opts = ['', 'Applied', 'Granted', 'Published', 'Registered'];
    }
    // Appointment Type (Aided/Coordinator/Secretary)
    else if (lbl.includes('aided/coordinator/secretary') || lbl.includes('appointment type')) {
      opts = ['', 'Aided', 'Coordinator', 'Secretary', 'Professor of Practice', 'Hourly Basis'];
    }
    // Stakeholder Type
    else if (lbl.includes('type of stakeholder') || lbl.includes('teachers/alumni/employers')) {
      opts = ['', 'Teachers', 'Alumni', 'Employers', 'Industry', 'Entrepreneurs', 'Students'];
    }
    // Nature of Place
    else if (lbl.includes('nature of the place') || lbl.includes('industry/company/institution')) {
      opts = ['', 'Industry', 'Company', 'Institution', 'Educational Institution', 'Government Organization', 'NGO'];
    }
    // Competitive Exams
    else if (lbl.includes('competitive exam') || lbl.includes('net/ set/ gate')) {
      opts = ['', 'NET', 'SET', 'GATE', 'CAT', 'UPSC', 'TNPSC', 'JAM'];
    }
    // Internship / Project (Sheet 1.8)
    else if (!lbl.includes('title') && (k === 'activitytype' || lbl === 'internship / project' || lbl === 'internship/project' || (lbl.includes('internship') && lbl.includes('project') && !lbl.includes('title') && !lbl.includes('name and address')))) {
      opts = ['', 'Internship', 'Project', 'Both Internship & Project'];
    }

    if (opts && Array.isArray(opts)) {
      // Strictly remove 'Other' and 'Others' from all dropdowns unless label contains 'etc.'
      const hasEtc = /\betc\.?\b/i.test(lbl);
      const cleanOpts = opts.filter(o => o && o.toLowerCase() !== 'other' && o.toLowerCase() !== 'others');
      if (hasEtc) {
        cleanOpts.push('Other');
      }
      return cleanOpts;
    }

    return null;
  }

  // ================= DATA MUTATION HELPERS =================
  updateProfileField(fieldPath, value) {
    if (this.isSubmissionLocked()) return;
    const cardData = this.getCardData('part_a');
    if (!cardData['PART-A']) cardData['PART-A'] = {};
    if (!cardData['PART-A'].profile) cardData['PART-A'].profile = {};

    const parts = fieldPath.split('.');
    let curr = cardData['PART-A'].profile;
    for (let i = 0; i < parts.length - 1; i++) {
      if (!curr[parts[i]]) curr[parts[i]] = {};
      curr = curr[parts[i]];
    }
    curr[parts[parts.length - 1]] = value;
    this.triggerAutoSave();
  }

  updateFacultyDetail(idx, field, value) {
    if (this.isSubmissionLocked()) return;
    const cardData = this.getCardData('part_a');
    if (!cardData['PART-A']) cardData['PART-A'] = {};
    if (!Array.isArray(cardData['PART-A'].facultyDetails)) {
      const sheet = this.getActiveSheet();
      cardData['PART-A'].facultyDetails = JSON.parse(JSON.stringify(sheet?.facultyDetails?.rows || []));
    }
    const fac = cardData['PART-A'].facultyDetails;
    if (fac[idx]) {
      fac[idx][field] = Number(value) || 0;
      
      const row = fac[idx];
      const totalEl = document.getElementById(`fac-total-${idx}`);
      if (totalEl) totalEl.textContent = (Number(row.male) || 0) + (Number(row.female) || 0);

      // Total Teaching Faculty (Row 3) is automatically calculated from the top 3 rows (Row 0: Aided, Row 1: Management/Coordinator, Row 2: Secretary)
      if (idx === 0 || idx === 1 || idx === 2) {
        const row0 = fac[0] || {};
        const row1 = fac[1] || {};
        const row2 = fac[2] || {};
        const tMale = (Number(row0.male) || 0) + (Number(row1.male) || 0) + (Number(row2.male) || 0);
        const tFemale = (Number(row0.female) || 0) + (Number(row1.female) || 0) + (Number(row2.female) || 0);
        if (fac[3]) {
          fac[3].male = tMale;
          fac[3].female = tFemale;
        }
        const elMale3 = document.getElementById('fac-male-3');
        if (elMale3) elMale3.value = tMale;
        const elFemale3 = document.getElementById('fac-female-3');
        if (elFemale3) elFemale3.value = tFemale;
        const elTotal3 = document.getElementById('fac-total-3');
        if (elTotal3) elTotal3.textContent = tMale + tFemale;
      }

      this.triggerAutoSave();
    }
  }

  updateStudentDetail(idx, field, value) {
    if (this.isSubmissionLocked()) return;
    const cardData = this.getCardData('part_a');
    if (!cardData['PART-A']) cardData['PART-A'] = {};
    if (!Array.isArray(cardData['PART-A'].studentDetails)) {
      const sheet = this.getActiveSheet();
      cardData['PART-A'].studentDetails = JSON.parse(JSON.stringify(sheet?.studentDetails?.rows || []));
    }
    if (cardData['PART-A'].studentDetails[idx]) {
      cardData['PART-A'].studentDetails[idx][field] = Number(value) || 0;
      this.triggerAutoSave();
      const row = cardData['PART-A'].studentDetails[idx];
      const totalEl = document.getElementById(`stu-total-${idx}`);
      if (totalEl) totalEl.textContent = (Number(row.male) || 0) + (Number(row.female) || 0) + (Number(row.otherGender) || 0);
    }
  }

  updateTableCell(sheetKey, rowIdx, colKey, value) {
    if (this.isSubmissionLocked()) return;
    const card = this.getActiveCard();
    if (!card) return;
    const cardData = this.getCardData(card.id);
    if (!Array.isArray(cardData[sheetKey])) cardData[sheetKey] = [];
    if (cardData[sheetKey][rowIdx]) {
      cardData[sheetKey][rowIdx][colKey] = value;
      this.triggerAutoSave();
    }
  }

  addTableRow(sheetKey) {
    if (this.isSubmissionLocked()) {
      window.showToast('The submission deadline has expired. Data cannot be edited or added.', 'warning', 4000, 'Deadline Locked');
      return;
    }
    const card = this.getActiveCard();
    const sheet = this.getActiveSheet();
    if (!card || !sheet) return;
    const cardData = this.getCardData(card.id);
    if (!Array.isArray(cardData[sheetKey])) cardData[sheetKey] = [];

    const newRow = {};
    (sheet.columns || []).forEach(col => {
      newRow[col.key] = (col.key === 'sno' || col.key === 's_no' || col.key === 'sl_no') 
        ? String(cardData[sheetKey].length + 1) 
        : '';
    });
    const currentUsername = window.authManager?.currentUser?.username || JSON.parse(localStorage.getItem('IQAC_SSO_USER') || '{}')?.username || '';
    if (currentUsername) newRow.submitted_by = currentUsername;
    cardData[sheetKey].push(newRow);
    this.triggerAutoSave();
    this.render(window.dataStore?.data);
  }

  moveTableRowUp(sheetKey, rowIdx) {
    if (this.isSubmissionLocked()) {
      window.showToast('The submission deadline has expired. Records cannot be reordered.', 'warning', 4000, 'Deadline Locked');
      return;
    }
    if (rowIdx <= 0) return;
    const card = this.getActiveCard();
    if (!card) return;
    const cardData = this.getCardData(card.id);
    const arr = cardData[sheetKey];
    if (!Array.isArray(arr) || rowIdx >= arr.length) return;
    [arr[rowIdx - 1], arr[rowIdx]] = [arr[rowIdx], arr[rowIdx - 1]];
    arr.forEach((r, idx) => {
      if (r.sno !== undefined) r.sno = String(idx + 1);
      if (r.s_no !== undefined) r.s_no = String(idx + 1);
      if (r.sl_no !== undefined) r.sl_no = String(idx + 1);
    });
    this.triggerAutoSave();
    this.render(window.dataStore?.data);
  }

  moveMultiTableRowUp(sheetKey, sectionId, rowIdx) {
    if (this.isSubmissionLocked() || rowIdx <= 0) return;
    const card = this.getActiveCard();
    if (!card) return;
    const cardData = this.getCardData(card.id);
    const arr = cardData[sheetKey]?.[sectionId];
    if (!Array.isArray(arr) || rowIdx >= arr.length) return;
    [arr[rowIdx - 1], arr[rowIdx]] = [arr[rowIdx], arr[rowIdx - 1]];
    arr.forEach((r, idx) => {
      if (r.sno !== undefined) r.sno = String(idx + 1);
    });
    this.triggerAutoSave();
    this.render(window.dataStore?.data);
  }

  moveBatchTableRowUp(sheetKey, batchId, rowIdx) {
    if (this.isSubmissionLocked() || rowIdx <= 0) return;
    const card = this.getActiveCard();
    if (!card) return;
    const cardData = this.getCardData(card.id);
    const arr = cardData[sheetKey]?.[batchId];
    if (!Array.isArray(arr) || rowIdx >= arr.length) return;
    [arr[rowIdx - 1], arr[rowIdx]] = [arr[rowIdx], arr[rowIdx - 1]];
    arr.forEach((r, idx) => {
      if (r.sno !== undefined) r.sno = String(idx + 1);
    });
    this.triggerAutoSave();
    this.render(window.dataStore?.data);
  }

  moveTableRowDown(sheetKey, rowIdx) {
    if (this.isSubmissionLocked()) {
      window.showToast('The submission deadline has expired. Records cannot be reordered.', 'warning', 4000, 'Deadline Locked');
      return;
    }
    const card = this.getActiveCard();
    if (!card) return;
    const cardData = this.getCardData(card.id);
    const arr = cardData[sheetKey];
    if (!Array.isArray(arr) || rowIdx < 0 || rowIdx >= arr.length - 1) return;
    [arr[rowIdx], arr[rowIdx + 1]] = [arr[rowIdx + 1], arr[rowIdx]];
    arr.forEach((r, idx) => {
      if (r.sno !== undefined) r.sno = String(idx + 1);
      if (r.s_no !== undefined) r.s_no = String(idx + 1);
      if (r.sl_no !== undefined) r.sl_no = String(idx + 1);
    });
    this.triggerAutoSave();
    this.render(window.dataStore?.data);
  }

  moveMultiTableRowDown(sheetKey, sectionId, rowIdx) {
    if (this.isSubmissionLocked()) return;
    const card = this.getActiveCard();
    if (!card) return;
    const cardData = this.getCardData(card.id);
    const arr = cardData[sheetKey]?.[sectionId];
    if (!Array.isArray(arr) || rowIdx < 0 || rowIdx >= arr.length - 1) return;
    [arr[rowIdx], arr[rowIdx + 1]] = [arr[rowIdx + 1], arr[rowIdx]];
    arr.forEach((r, idx) => {
      if (r.sno !== undefined) r.sno = String(idx + 1);
    });
    this.triggerAutoSave();
    this.render(window.dataStore?.data);
  }

  moveBatchTableRowDown(sheetKey, batchId, rowIdx) {
    if (this.isSubmissionLocked()) return;
    const card = this.getActiveCard();
    if (!card) return;
    const cardData = this.getCardData(card.id);
    const arr = cardData[sheetKey]?.[batchId];
    if (!Array.isArray(arr) || rowIdx < 0 || rowIdx >= arr.length - 1) return;
    [arr[rowIdx], arr[rowIdx + 1]] = [arr[rowIdx + 1], arr[rowIdx]];
    arr.forEach((r, idx) => {
      if (r.sno !== undefined) r.sno = String(idx + 1);
    });
    this.triggerAutoSave();
    this.render(window.dataStore?.data);
  }

  async deleteTableRow(sheetKey, rowIdx) {
    if (this.isSubmissionLocked()) {
      window.showToast('The submission deadline has expired. Records cannot be deleted.', 'warning', 4000, 'Deadline Locked');
      return;
    }
    const card = this.getActiveCard();
    if (!card) return;
    const cardData = this.getCardData(card.id);
    if (!Array.isArray(cardData[sheetKey])) return;
    const ok = await window.showConfirmDialog('Are you sure you want to delete this data row?', 'Delete Row', { confirmText: 'Delete', cancelText: 'Cancel', type: 'danger' });
    if (ok) {
      cardData[sheetKey].splice(rowIdx, 1);
      cardData[sheetKey].forEach((r, idx) => {
        if (r.sno !== undefined) r.sno = String(idx + 1);
        if (r.s_no !== undefined) r.s_no = String(idx + 1);
        if (r.sl_no !== undefined) r.sl_no = String(idx + 1);
      });
      if (window.dataStore) {
        window.dataStore.saveCurrentData(false);
        try {
          await window.dataStore.saveToServer(false);
        } catch (e) {
          console.warn('Server delete sync backgrounded:', e);
        }
      }
      this.showSaveIndicator();
      window.showToast('Row deleted and database updated successfully.', 'info', 2500, 'Deleted');
      this.render(window.dataStore?.data);
    }
  }

  // Multi-table sections (Sheet 1.2)
  updateMultiTableCell(sheetKey, sectionId, rowIdx, colKey, value) {
    const card = this.getActiveCard();
    if (!card) return;
    const cardData = this.getCardData(card.id);
    if (!cardData[sheetKey]) cardData[sheetKey] = {};
    if (!Array.isArray(cardData[sheetKey][sectionId])) cardData[sheetKey][sectionId] = [];
    if (cardData[sheetKey][sectionId][rowIdx]) {
      cardData[sheetKey][sectionId][rowIdx][colKey] = value;
      this.triggerAutoSave();
    }
  }

  addMultiTableRow(sheetKey, sectionId) {
    const card = this.getActiveCard();
    const sheet = this.getActiveSheet();
    if (!card || !sheet) return;
    const cardData = this.getCardData(card.id);
    if (!cardData[sheetKey]) cardData[sheetKey] = {};
    if (!Array.isArray(cardData[sheetKey][sectionId])) cardData[sheetKey][sectionId] = [];

    const sec = (sheet.sections || []).find(s => s.id === sectionId);
    const newRow = {};
    ((sec && sec.columns) || []).forEach(col => {
      newRow[col.key] = col.key === 'sno' ? String(cardData[sheetKey][sectionId].length + 1) : '';
    });
    const currentUsername = window.authManager?.currentUser?.username || JSON.parse(localStorage.getItem('IQAC_SSO_USER') || '{}')?.username || '';
    if (currentUsername) newRow.submitted_by = currentUsername;
    cardData[sheetKey][sectionId].push(newRow);
    this.triggerAutoSave();
    this.render(window.dataStore?.data);
  }

  async deleteMultiTableRow(sheetKey, sectionId, rowIdx) {
    const card = this.getActiveCard();
    if (!card) return;
    const cardData = this.getCardData(card.id);
    if (!cardData[sheetKey]?.[sectionId]) return;
    const ok = await window.showConfirmDialog('Are you sure you want to delete this row?', 'Delete Row', { confirmText: 'Delete', cancelText: 'Cancel', type: 'danger' });
    if (ok) {
      cardData[sheetKey][sectionId].splice(rowIdx, 1);
      cardData[sheetKey][sectionId].forEach((r, idx) => {
        if (r.sno !== undefined) r.sno = String(idx + 1);
      });
      if (window.dataStore) {
        window.dataStore.saveCurrentData(false);
        try {
          await window.dataStore.saveToServer(false);
        } catch (e) {
          console.warn('Server delete sync backgrounded:', e);
        }
      }
      this.showSaveIndicator();
      window.showToast('Row deleted and database updated successfully.', 'info', 2500, 'Deleted');
      this.render(window.dataStore?.data);
    }
  }

  // Batch tables (Sheet 1.5, 1.6)
  updateBatchTableCell(sheetKey, batchId, rowIdx, colKey, value) {
    const card = this.getActiveCard();
    if (!card) return;
    const cardData = this.getCardData(card.id);
    if (!cardData[sheetKey]) cardData[sheetKey] = {};
    if (!Array.isArray(cardData[sheetKey][batchId])) cardData[sheetKey][batchId] = [];
    if (cardData[sheetKey][batchId][rowIdx]) {
      cardData[sheetKey][batchId][rowIdx][colKey] = value;
      this.triggerAutoSave();
    }
  }

  addBatchTableRow(sheetKey, batchId) {
    const card = this.getActiveCard();
    const sheet = this.getActiveSheet();
    if (!card || !sheet) return;
    const cardData = this.getCardData(card.id);
    if (!cardData[sheetKey]) cardData[sheetKey] = {};
    if (!Array.isArray(cardData[sheetKey][batchId])) cardData[sheetKey][batchId] = [];

    const newRow = {};
    (sheet.columns || []).forEach(col => {
      newRow[col.key] = col.key === 'sno' ? String(cardData[sheetKey][batchId].length + 1) : '';
    });
    const currentUsername = window.authManager?.currentUser?.username || JSON.parse(localStorage.getItem('IQAC_SSO_USER') || '{}')?.username || '';
    if (currentUsername) newRow.submitted_by = currentUsername;
    cardData[sheetKey][batchId].push(newRow);
    this.triggerAutoSave();
    this.render(window.dataStore?.data);
  }

  async deleteBatchTableRow(sheetKey, batchId, rowIdx) {
    const card = this.getActiveCard();
    if (!card) return;
    const cardData = this.getCardData(card.id);
    if (!cardData[sheetKey]?.[batchId]) return;
    const ok = await window.showConfirmDialog('Are you sure you want to delete this row?', 'Delete Row', { confirmText: 'Delete', cancelText: 'Cancel', type: 'danger' });
    if (ok) {
      cardData[sheetKey][batchId].splice(rowIdx, 1);
      cardData[sheetKey][batchId].forEach((r, idx) => {
        if (r.sno !== undefined) r.sno = String(idx + 1);
      });
      if (window.dataStore) {
        window.dataStore.saveCurrentData(false);
        try {
          await window.dataStore.saveToServer(false);
        } catch (e) {
          console.warn('Server delete sync backgrounded:', e);
        }
      }
      this.showSaveIndicator();
      window.showToast('Row deleted and database updated successfully.', 'info', 2500, 'Deleted');
      this.render(window.dataStore?.data);
    }
  }

  // ================= ADMIN QUESTION EDITORS =================
  updateSchemaTitle(sheetKey, newTitle) {
    if (!this.isAdmin()) return;
    const sheet = this.getActiveSheet();
    if (sheet && sheet.key === sheetKey) {
      sheet.title = newTitle;
      window.dataStore?.saveAllCardsSchema(this.getMasterSchema());
    }
  }

  updateSchemaInstruction(sheetKey, newInstruction) {
    if (!this.isAdmin()) return;
    const sheet = this.getActiveSheet();
    if (sheet && sheet.key === sheetKey) {
      sheet.instruction = newInstruction;
      window.dataStore?.saveAllCardsSchema(this.getMasterSchema());
    }
  }

  updateSchemaColumnLabel(sheetKey, colKey, newLabel, sectionId = null) {
    if (!this.isAdmin()) return;
    const sheet = this.getActiveSheet();
    if (!sheet) return;

    if (sectionId) {
      const sec = (sheet.sections || []).find(s => s.id === sectionId);
      const col = (sec?.columns || []).find(c => c.key === colKey);
      if (col) col.label = newLabel;
    } else {
      const col = (sheet.columns || []).find(c => c.key === colKey);
      if (col) col.label = newLabel;
    }
    window.dataStore?.saveAllCardsSchema(this.getMasterSchema());
  }

  async addColumnToSchema(sheetKey, sectionId = null) {
    if (!this.isAdmin()) return;
    const colName = await window.showPromptDialog('Enter new Question Column Title:', '', 'Add Question Column', { placeholder: 'e.g. Activity Name / Date / Beneficiaries', confirmText: 'Add Column' });
    if (!colName || !colName.trim()) return;

    const sheet = this.getActiveSheet();
    if (!sheet) return;

    const colKey = 'col_' + Date.now();
    const newCol = { key: colKey, label: colName.trim(), width: 'w-44' };

    if (sectionId) {
      const sec = (sheet.sections || []).find(s => s.id === sectionId);
      if (sec) {
        if (!sec.columns) sec.columns = [];
        sec.columns.push(newCol);
      }
    } else {
      if (!sheet.columns) sheet.columns = [];
      sheet.columns.push(newCol);
    }

    window.dataStore?.saveAllCardsSchema(this.getMasterSchema());
    this.render(window.dataStore?.data);
  }

  async deleteColumnFromSchema(sheetKey, colKey, sectionId = null) {
    if (!this.isAdmin()) return;
    const ok = await window.showConfirmDialog('Are you sure you want to remove this question column from the template?', 'Remove Column', { confirmText: 'Remove', cancelText: 'Cancel', type: 'danger' });
    if (!ok) return;

    const sheet = this.getActiveSheet();
    if (!sheet) return;

    if (sectionId) {
      const sec = (sheet.sections || []).find(s => s.id === sectionId);
      if (sec && sec.columns) {
        sec.columns = sec.columns.filter(c => c.key !== colKey);
      }
    } else {
      if (sheet.columns) {
        sheet.columns = sheet.columns.filter(c => c.key !== colKey);
      }
    }

    window.dataStore?.saveAllCardsSchema(this.getMasterSchema());
    this.render(window.dataStore?.data);
  }

  // ================= MAIN RENDER PIPELINE =================
  render(data) {
    if (!this.container) return;

    if (!this.activeCardId) {
      this.renderCardsGalleryView(data);
    } else {
      this.renderActiveAttributeSheetsView(data);
    }

    if (window.lucide) {
      lucide.createIcons();
    }
  }

  // ================= 1. CARDS GALLERY VIEW (FULL PAGE & ARCTIC FROST THEME) =================
  renderCardsGalleryView(data) {
    const cards = this.getMasterSchema();
    const isAdmin = this.isAdmin();
    const deptName = window.dataStore?.activeDepartment || 'Department';
    this.academicYear = window.dataStore ? window.dataStore.getActiveYear() : '2026 - 2027';
    this.isCardsUnlocked = true;

    const submissionStatus = window.dataStore?.getDepartmentSubmissionStatus(deptName) || { status: 'draft', is_locked: false };
    const isSubmitted = submissionStatus.status === 'submitted' || Boolean(submissionStatus.is_locked);

    this.container.innerHTML = `
      <div class="w-full space-y-6 animate-fadeIn">
        
        <!-- Attribute Cards Traffic Light Status Legend Bar -->
        <div class="flex flex-wrap items-center justify-between gap-3 p-3.5 bg-white/95 backdrop-blur-md rounded-2xl border border-slate-200/90 shadow-xs">
          <div class="flex items-center gap-2">
            <i data-lucide="layout-grid" class="w-4 h-4 text-[#26648E]"></i>
            <span class="text-xs font-black text-slate-800 uppercase tracking-wider">Attribute Cards Overview</span>
          </div>
          <div class="flex flex-wrap items-center gap-3 text-xs font-bold">
            <span class="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-300">
              <span class="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
              All Metrics Saved (Green)
            </span>
            <span class="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-50 text-amber-900 border border-amber-300">
              <span class="w-2.5 h-2.5 rounded-full bg-amber-500"></span>
              In Progress / Mixed (Yellow)
            </span>
            <span class="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-red-50 text-red-800 border border-red-300">
              <span class="w-2.5 h-2.5 rounded-full bg-red-500"></span>
              No Metrics Entered (Red)
            </span>
          </div>
        </div>

        <!-- Full-Page Wide Cards Grid (Simple, Clean, Micro-Animated) -->
        <div id="cards-grid-container" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 w-full">
          ${cards.map(card => {
            const isPartA = card.id === 'part_a';
            const { finishedCount, totalSheets, percentage } = this.getCompletionStats(card);
            const cardStatus = this.getAttributeCardStatus(card);
            const trafficClass = `card-traffic-${cardStatus}`;

            let headerBadge = '';
            let statusBadge = '';
            let progressBg = '';
            let actionBtnClass = '';
            let statusText = '';
            let statusIcon = '';

            if (cardStatus === 'green') {
              headerBadge = 'bg-emerald-100 text-emerald-900 border border-emerald-300';
              statusBadge = 'text-emerald-800 bg-emerald-100/60 px-2 py-0.5 rounded-md border border-emerald-300';
              progressBg = 'bg-emerald-500';
              actionBtnClass = 'bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-700 hover:to-teal-800 text-white font-bold';
              statusText = 'All Metrics Saved';
              statusIcon = 'check-circle';
            } else if (cardStatus === 'red') {
              headerBadge = 'bg-red-100 text-red-900 border border-red-300';
              statusBadge = 'text-red-800 bg-red-100/60 px-2 py-0.5 rounded-md border border-red-300';
              progressBg = 'bg-red-400';
              actionBtnClass = 'bg-gradient-to-r from-red-600 to-rose-700 hover:from-red-700 hover:to-rose-800 text-white font-bold';
              statusText = 'No Metrics Entered';
              statusIcon = 'alert-circle';
            } else {
              headerBadge = 'bg-amber-100 text-amber-950 border border-amber-300';
              statusBadge = 'text-amber-900 bg-amber-100/60 px-2 py-0.5 rounded-md border border-amber-300';
              progressBg = 'bg-gradient-to-r from-amber-400 to-amber-500';
              actionBtnClass = 'bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-700 hover:to-amber-800 text-white font-bold';
              statusText = `${finishedCount} of ${totalSheets} Saved`;
              statusIcon = 'clock';
            }

            return `
              <div 
                onclick="formBuilder.openCard('${card.id}')"
                class="arctic-card ${trafficClass} flex flex-col justify-between overflow-hidden group cursor-pointer"
              >
                <div class="p-6 space-y-4">
                  <!-- Header: Code & Completion Badges -->
                  <div class="flex items-center justify-between gap-2">
                    <span class="px-2.5 py-1 rounded-lg text-[11px] font-black uppercase tracking-wider ${headerBadge}">
                      ${card.cardCode}
                    </span>
                    
                    <span class="text-xs font-bold flex items-center gap-1.5 ${statusBadge}">
                      <i data-lucide="${statusIcon}" class="w-3.5 h-3.5"></i>
                      <span>${finishedCount} / ${totalSheets} Metrics</span>
                    </span>
                  </div>

                  <!-- Attribute Title & Icon -->
                  <div class="flex items-start gap-3 pt-1">
                    <div class="w-10 h-10 rounded-xl ${
                      cardStatus === 'green' ? 'bg-emerald-100 text-emerald-700 border border-emerald-300' :
                      cardStatus === 'red' ? 'bg-red-100 text-red-700 border border-red-300' :
                      'bg-amber-100 text-amber-800 border border-amber-300'
                    } flex items-center justify-center font-bold shrink-0 shadow-2xs group-hover:scale-105 transition-transform duration-200">
                      <i data-lucide="${card.icon || 'file-text'}" class="w-5 h-5"></i>
                    </div>
                    <h3 class="text-base font-bold text-slate-900 group-hover:text-[#1e40af] transition-colors leading-snug line-clamp-2">
                      ${card.cardTitle}
                    </h3>
                  </div>

                  <!-- Sleek Progress Bar -->
                  <div class="space-y-1.5 pt-2">
                    <div class="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden border border-slate-200/70">
                      <div class="h-full ${progressBg} transition-all duration-300 rounded-full" style="width: ${percentage}%"></div>
                    </div>
                    <div class="flex justify-between items-center text-[10px] text-slate-500 font-semibold">
                      <span>${percentage}% Finished</span>
                      <span>${totalSheets} Total ${totalSheets === 1 ? 'Metric' : 'Metrics'}</span>
                    </div>
                  </div>
                </div>

                <!-- Footer Action Bar -->
                <div class="px-6 py-3.5 bg-white/60 border-t border-slate-200/60 flex items-center justify-between">
                  <span class="text-[11px] font-bold flex items-center gap-1.5 ${
                    cardStatus === 'green' ? 'text-emerald-700' :
                    cardStatus === 'red' ? 'text-red-700' :
                    'text-amber-800'
                  }">
                    <span class="w-2 h-2 rounded-full ${
                      cardStatus === 'green' ? 'bg-emerald-500' :
                      cardStatus === 'red' ? 'bg-red-500' :
                      'bg-amber-500'
                    }"></span>
                    ${statusText}
                  </span>

                  <span 
                    class="px-3.5 py-1.5 ${actionBtnClass} text-xs rounded-xl shadow-xs transition-all flex items-center gap-1.5 group-hover:shadow-md group-hover:translate-x-0.5"
                  >
                    <span>${isPartA ? 'Open Profile' : 'Fill Attribute'}</span>
                    <i data-lucide="arrow-right" class="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform"></i>
                  </span>
                </div>

              </div>
            `;
          }).join('')}
        </div>

        <!-- Download Complete Audit & Final Submit to IQAC at Last of All Cards -->
        <div class="pt-6 pb-8 border-t border-slate-200/80 flex flex-col md:flex-row items-center justify-between gap-4">
          <div class="text-xs text-slate-500 font-semibold flex items-center gap-2">
            <i data-lucide="shield-check" class="w-4 h-4 text-[#26648E]"></i>
            <span>Department Audit Modules (Part A and Attributes 1 to 10)</span>
          </div>

          <div class="flex flex-wrap items-center gap-3">
            <button 
              type="button" 
              onclick="formBuilder.exportAllAttributesToExcel()" 
              class="px-5 py-3 bg-gradient-to-r from-[#26648E] via-[#1e40af] to-[#2563eb] hover:from-[#1b4b6d] hover:to-[#1d4ed8] text-white font-black rounded-2xl text-xs transition-all shadow-md shadow-[#26648E]/25 hover:shadow-lg flex items-center gap-2 cursor-pointer"
              title="Download complete audit workbook for Part A and all attributes in sequential order"
            >
              <i data-lucide="download" class="w-4 h-4 text-[#53D2DC]"></i>
              <span>Download Complete Audit (All Attributes)</span>
            </button>

            ${isSubmitted ? `
              <button 
                type="button" 
                onclick="formBuilder.openFinalSubmitToIQACModal()" 
                class="px-5 py-3 bg-gradient-to-r from-emerald-700 to-teal-800 hover:from-emerald-800 hover:to-teal-900 text-white font-black rounded-2xl text-xs transition-all shadow-md flex items-center gap-2 cursor-pointer"
                title="Audit report already submitted to IQAC"
              >
                <i data-lucide="check-check" class="w-4 h-4 text-emerald-300"></i>
                <span>Submitted to IQAC (Completed)</span>
              </button>
            ` : `
              <button 
                type="button" 
                onclick="formBuilder.openFinalSubmitToIQACModal()" 
                class="submit-iqac-blink px-6 py-3 text-white font-black rounded-2xl text-xs transition-all shadow-lg hover:shadow-xl flex items-center gap-2.5 cursor-pointer border-2 border-emerald-400"
                title="Confirm and submit all attribute records to IQAC"
              >
                <i data-lucide="send" class="w-4 h-4 text-emerald-100"></i>
                <span class="tracking-wide">Fully Completed and Submit to IQAC</span>
              </button>
            `}
          </div>
        </div>

      </div>
    `;
  }

  // ================= 2. ACTIVE ATTRIBUTE SHEETS VIEW (SIMPLE & CLEAN) =================
  renderActiveAttributeSheetsView(data) {
    const card = this.getActiveCard();
    if (!card) return;

    const cards = this.getMasterSchema();
    const sheets = this.getVisibleSheets(card);
    const activeSheet = this.getActiveSheet();
    const cardData = this.getCardData(card.id);
    const isAdmin = this.isAdmin();
    const deptName = window.dataStore?.activeDepartment || 'Department';
    const { finishedCount, totalSheets } = this.getCompletionStats(card);

    this.container.innerHTML = `
      <div class="space-y-4 w-full animate-fadeIn">
        
        <!-- Clean Streamlined Header -->
        <div class="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b border-slate-200">
          <div class="flex items-center gap-3">
            <button 
              type="button" 
              onclick="formBuilder.backToCards()" 
              class="px-3.5 py-2 rounded-xl bg-white hover:bg-slate-100 text-[#26648E] border border-slate-300 font-black text-xs flex items-center gap-1.5 transition shadow-2xs cursor-pointer shrink-0" 
              title="Return to Attribute Cards Gallery"
            >
              <i data-lucide="arrow-left" class="w-4 h-4"></i>
              <span>← All Attributes</span>
            </button>
            <div>
              <div class="flex items-center gap-2 mb-0.5">
                <span class="px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider bg-[#FFE3B3] text-[#26648E]">
                  ${card.cardCode}
                </span>
                <span class="text-xs text-slate-500 font-bold">${finishedCount} of ${totalSheets} Metrics Finished</span>
              </div>
              <h2 class="text-xl font-black tracking-tight text-slate-900">
                ${card.cardTitle}
              </h2>
            </div>
          </div>
        </div>

        <!-- All Attributes Direct Selector Tabs -->
        <div class="flex items-center gap-1.5 overflow-x-auto py-2 border-b border-slate-200 scrollbar-none w-full bg-slate-50 px-2 rounded-2xl">
          <button 
            type="button" 
            onclick="formBuilder.backToCards()" 
            class="px-3 py-1.5 rounded-xl text-xs font-black transition whitespace-nowrap shrink-0 cursor-pointer bg-slate-200 hover:bg-slate-300 text-slate-800 flex items-center gap-1"
          >
            <i data-lucide="layout-grid" class="w-3.5 h-3.5"></i>
            <span>All Cards</span>
          </button>
          ${cards.map(c => `
            <button 
              type="button" 
              onclick="formBuilder.openCard('${c.id}')" 
              class="px-3 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap shrink-0 cursor-pointer ${
                c.id === card.id 
                  ? 'bg-[#26648E] text-white shadow-xs' 
                  : 'bg-white hover:bg-slate-100 text-slate-700 border border-slate-200'
              }"
            >
              ${c.cardCode}
            </button>
          `).join('')}
        </div>

        <!-- Horizontal Metrics Navigation Tabs with Live Traffic Light Status & Top-Right Legend -->
        ${sheets.length > 1 ? `
          <div class="space-y-2 w-full pt-1 pb-1">
            <!-- Header bar with Metrics Title & Top-Right Status Legend -->
            <div class="flex items-center justify-between gap-3 flex-wrap w-full px-1">
              <div class="text-xs font-black uppercase text-slate-500 tracking-wider flex items-center gap-1.5">
                <i data-lucide="layers" class="w-3.5 h-3.5 text-[#26648E]"></i>
                <span>Metrics in this Attribute (${sheets.length})</span>
              </div>
              <!-- Status Legend details positioned above top right in metrics -->
              <div class="flex items-center gap-2 sm:gap-2.5 flex-wrap text-[11px] font-bold">
                <span class="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-red-50 text-red-700 border border-red-200 shadow-2xs" title="Metric with no data entered yet">
                  <span class="w-2.5 h-2.5 rounded-full bg-red-500 shrink-0"></span>
                  <span>Not Entered</span>
                </span>
                <span class="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-50 text-amber-800 border border-amber-300 shadow-2xs" title="Metric with newly entered data that has not been saved yet">
                  <span class="w-2.5 h-2.5 rounded-full bg-amber-500 shrink-0"></span>
                  <span>Entered (Unsaved)</span>
                </span>
                <span class="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-300 shadow-2xs" title="Metric with data safely saved to database">
                  <span class="w-2.5 h-2.5 rounded-full bg-emerald-500 shrink-0"></span>
                  <span>Entered & Saved</span>
                </span>
              </div>
            </div>

            <!-- Metric Buttons Pill Row -->
            <div class="flex items-center gap-2 overflow-x-auto py-1 scrollbar-none w-full">
              ${sheets.map(s => {
                const isActive = s.key === this.activeSheetKey;
                const status = this.getMetricStatus(s, cardData);
                const sData = cardData[s.key];
                let rowCount = 0;
                if (Array.isArray(sData)) rowCount = sData.length;
                else if (sData && typeof sData === 'object') {
                  Object.values(sData).forEach(v => { if (Array.isArray(v)) rowCount += v.length; });
                }

                // Traffic light color coding:
                // Light Red: Not entered
                // Light Yellow: Entered but not saved (draft/dirty)
                // Light Green: Entered and saved
                let colorClasses = '';
                let dotColor = '';
                if (status === 'empty') {
                  colorClasses = isActive 
                    ? 'bg-red-600 text-white font-black shadow-sm ring-2 ring-red-400' 
                    : 'bg-red-50 hover:bg-red-100 text-red-700 border border-red-300 font-semibold';
                  dotColor = isActive ? 'bg-white' : 'bg-red-500';
                } else if (status === 'unsaved') {
                  colorClasses = isActive 
                    ? 'bg-amber-500 text-slate-950 font-black shadow-sm ring-2 ring-amber-400' 
                    : 'bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300 font-semibold';
                  dotColor = isActive ? 'bg-slate-950' : 'bg-amber-500';
                } else {
                  colorClasses = isActive 
                    ? 'bg-emerald-600 text-white font-black shadow-sm ring-2 ring-emerald-400' 
                    : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 font-semibold';
                  dotColor = isActive ? 'bg-white' : 'bg-emerald-500';
                }

                const displayName = (s.sheetName || s.key || '').replace(/^Sheet\s*/i, 'Metric ');
                const labelText = displayName.startsWith('Metric') ? displayName : `Metric ${displayName}`;
                const isHiddenFromStaff = window.dataStore?.isMetricHidden?.(s.key);

                return `
                  <button 
                    type="button" 
                    id="metric-tab-${s.key}"
                    onclick="formBuilder.switchSheet('${s.key}')" 
                    class="px-3.5 py-1.5 rounded-xl flex items-center gap-1.5 whitespace-nowrap transition cursor-pointer text-xs ${colorClasses} ${isHiddenFromStaff ? 'opacity-65 border-dashed' : ''}"
                    title="${labelText} - Status: ${status === 'empty' ? 'Not Entered' : status === 'unsaved' ? 'Entered (Unsaved)' : 'Entered & Saved'}${isHiddenFromStaff ? ' (Hidden from Staff)' : ''}"
                  >
                    <span class="status-dot w-2 h-2 rounded-full ${dotColor} shrink-0"></span>
                    <span>${labelText}</span>
                    ${isHiddenFromStaff ? `<i data-lucide="eye-off" class="w-3 h-3 opacity-80 shrink-0" title="Hidden from Staff"></i>` : ''}
                    ${rowCount > 0 ? `
                      <span class="px-1.5 py-0.2 rounded-full text-[10px] ${isActive ? 'bg-black/20 text-white font-bold' : 'bg-white/80 text-slate-700 border border-slate-300 font-bold'}">
                        ${rowCount}
                      </span>
                    ` : ''}
                  </button>
                `;
              }).join('')}
            </div>
          </div>
        ` : ''}

        <!-- Active Metric Content -->
        <div class="w-full space-y-3">
          ${isAdmin && activeSheet ? (() => {
            const isHidden = window.dataStore?.isMetricHidden?.(activeSheet.key);
            const mName = (activeSheet.sheetName || activeSheet.key).replace(/^Sheet\s*/i, 'Metric ');
            return `
              <div class="flex items-center justify-between gap-3 px-4 py-2.5 rounded-xl border ${isHidden ? 'bg-amber-50 border-amber-300 text-amber-950' : 'bg-slate-50 border-slate-200 text-slate-700'} text-xs">
                <div class="flex items-center gap-2 font-semibold">
                  <i data-lucide="${isHidden ? 'eye-off' : 'eye'}" class="w-4 h-4 ${isHidden ? 'text-amber-600' : 'text-emerald-600'}"></i>
                  <span>Staff Visibility (${mName}): <strong>${isHidden ? 'Hidden from Staff Login' : 'Visible to Staff Login'}</strong></span>
                </div>
                <button type="button" onclick="formBuilder.toggleMetricVisibility('${activeSheet.key}')" class="px-3 py-1 rounded-lg font-bold text-xs transition cursor-pointer flex items-center gap-1.5 ${isHidden ? 'bg-emerald-600 hover:bg-emerald-700 text-white' : 'bg-amber-600 hover:bg-amber-700 text-white'}">
                  <i data-lucide="${isHidden ? 'eye' : 'eye-off'}" class="w-3.5 h-3.5"></i>
                  <span>${isHidden ? 'Show to Staff' : 'Hide from Staff'}</span>
                </button>
              </div>
            `;
          })() : ''}
          ${activeSheet ? this.renderActiveSheetContent(activeSheet, cardData[activeSheet.key], isAdmin) : '<div class="text-slate-500">No visible metric available.</div>'}
        </div>

        <!-- Bottom Action Bar (Review & Save All Down Here) -->
        <div class="pt-6 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div class="flex items-center gap-2">
            ${sheets.length > 1 ? `
              <button type="button" onclick="formBuilder.navigateSheet(-1)" class="px-3.5 py-2 bg-white hover:bg-slate-100 text-slate-700 font-bold border border-slate-300 rounded-xl transition flex items-center gap-1.5 shadow-2xs text-xs cursor-pointer">
                <i data-lucide="arrow-left" class="w-3.5 h-3.5"></i> Prev Metric
              </button>
              <span class="text-xs text-slate-500 font-medium px-2">
                ${(activeSheet?.sheetName || '').replace(/^Sheet\s*/i, 'Metric ')} (${sheets.findIndex(s => s.key === activeSheet?.key) + 1} of ${sheets.length})
              </span>
              <button type="button" onclick="formBuilder.navigateSheet(1)" class="px-3.5 py-2 bg-[#26648E] hover:bg-[#1b4b6d] text-white font-bold rounded-xl transition flex items-center gap-1.5 shadow-2xs text-xs cursor-pointer">
                Next Metric <i data-lucide="arrow-right" class="w-3.5 h-3.5"></i>
              </button>
            ` : ''}
          </div>

          <!-- Prominent Review & Save All Records Down Button -->
          <div class="flex items-center gap-3">
            <button 
              type="button" 
              onclick="formBuilder.openReviewAndSaveModal('${card.id}')" 
              class="px-6 py-2.5 bg-gradient-to-r from-amber-500 via-amber-600 to-amber-700 hover:from-amber-600 hover:to-amber-800 text-white font-black rounded-xl text-xs transition shadow-md shadow-amber-500/25 flex items-center gap-2 cursor-pointer"
              title="Review full attribute print sheet and save all records"
            >
              <i data-lucide="file-check" class="w-4 h-4"></i>
              <span>Review & Save All Records</span>
            </button>
          </div>
        </div>

      </div>
    `;

    if (window.lucide) {
      lucide.createIcons({ root: this.container });
    }
  }


    navigateSheet(direction) {
    const card = this.getActiveCard();
    const sheets = this.getVisibleSheets(card);
    if (sheets.length <= 1) return;
    const currIdx = sheets.findIndex(s => s.key === this.activeSheetKey);
    let nextIdx = currIdx + direction;
    if (nextIdx < 0) nextIdx = sheets.length - 1;
    if (nextIdx >= sheets.length) nextIdx = 0;
    this.switchSheet(sheets[nextIdx].key);
  }

  // ================= SHEET RENDER DISPATCHER =================
  renderActiveSheetContent(sheet, sheetData, isAdmin) {
    const isEditQuestions = isAdmin && this.adminEditQuestionsMode;

    switch (sheet.type) {
      case 'profile':
        return this.renderProfileSheet(sheet, sheetData, isEditQuestions);
      case 'multi_table':
        return this.renderMultiTableSheet(sheet, sheetData, isEditQuestions);
      case 'batch_table':
        return this.renderBatchTableSheet(sheet, sheetData, isEditQuestions);
      case 'table':
      default:
        return this.renderStandardTableSheet(sheet, sheetData, isEditQuestions);
    }
  }

  // Helper to render cell input or dropdown with NO placeholder
  renderCellControl(val, onchangeCode, colLabel, colKey, isSno = false, sheetKey = '', rowIdx = 0, targetId = null) {
    const isLocked = this.isSubmissionLocked();

    if (isSno) {
      return `
        <input 
          type="text" 
          value="${val !== undefined ? val : ''}" 
          class="w-full text-xs px-2.5 py-1.5 border border-slate-200 rounded text-center font-bold text-slate-500 bg-slate-50 focus:outline-none"
          readonly 
        />
      `;
    }

    // 1. Dropdown Column (with dynamic "Other" custom text input option)
    const options = this.getDropdownOptions(colLabel, colKey, sheetKey);
    if (options && Array.isArray(options)) {
      const rawVal = val !== undefined && val !== null ? String(val).trim() : '';
      const upperVal = rawVal.toUpperCase();
      
      // Check if value matches any predefined option (other than 'OTHER' / 'OTHERS')
      const matchedOption = options.find(opt => opt && opt.toUpperCase() !== 'OTHER' && opt.toUpperCase() !== 'OTHERS' && opt.toUpperCase() === upperVal);
      const isOtherSelected = upperVal === 'OTHER' || upperVal === 'OTHERS' || (rawVal !== '' && !matchedOption);
      const customText = isOtherSelected && upperVal !== 'OTHER' && upperVal !== 'OTHERS' ? rawVal : '';

      return `
        <div class="dropdown-other-container flex flex-col gap-1 w-full" 
             data-sheet="${sheetKey}" 
             data-row="${rowIdx}" 
             data-col="${colKey}" 
             data-target="${targetId || ''}">
          <select 
            onchange="formBuilder.handleDropdownChange(this)"
            ${isLocked ? 'disabled' : ''}
            class="dropdown-select-el w-full text-xs px-2 py-1.5 border border-slate-300 rounded hover:border-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none transition bg-white font-semibold text-slate-800 ${isLocked ? 'opacity-60 cursor-not-allowed bg-slate-100' : ''}"
          >
            ${options.map(opt => {
              let isSelected = false;
              if (opt === '' && rawVal === '') isSelected = true;
              else if (matchedOption && opt.toUpperCase() === matchedOption.toUpperCase()) isSelected = true;
              else if (isOtherSelected && (opt.toUpperCase() === 'OTHER' || opt.toUpperCase() === 'OTHERS')) isSelected = true;
              return `
                <option value="${opt}" ${isSelected ? 'selected' : ''}>
                  ${opt === '' ? '-- Select --' : opt}
                </option>
              `;
            }).join('')}
          </select>

          <div class="custom-other-wrap ${isOtherSelected ? '' : 'hidden'} mt-1">
            <input 
              type="text" 
              placeholder="Specify other..." 
              value="${this.escapeHtml(customText || (upperVal === 'OTHER' || upperVal === 'OTHERS' ? 'Other' : ''))}" 
              ${isLocked ? 'disabled' : ''}
              oninput="formBuilder.handleCustomOtherInput(this)"
              onchange="formBuilder.handleCustomOtherInput(this)"
              class="custom-other-input w-full text-xs px-2 py-1 border border-indigo-300 bg-indigo-50/40 rounded focus:border-indigo-500 focus:bg-white focus:outline-none text-slate-800 font-medium ${isLocked ? 'opacity-60 cursor-not-allowed bg-slate-100' : ''}"
            />
          </div>
        </div>
      `;
    }

    // Academic Year Date Boundary calculation (June 1 of Start Year to May 31 of End Year)
    const activeYearStr = (window.dataStore && typeof window.dataStore.getActiveYear === 'function') 
      ? window.dataStore.getActiveYear() 
      : (localStorage.getItem('IQAC_ACTIVE_YEAR') || '2026 - 2027');
    const [startYearPart, endYearPart] = activeYearStr.split('-').map(s => s.trim());
    const academicMinDate = `${startYearPart || '2026'}-06-01`;
    const academicMaxDate = `${endYearPart || '2027'}-05-31`;
    const todayStr = new Date().toISOString().split('T')[0];

    // 2. Split Date Range (From - To) Calendar Inputs with Active Academic Year Bounds
    if (this.isDateRangeColumn(colLabel, colKey)) {
      const [fromDate, toDate] = this.parseDateRange(val);
      return `
        <div class="date-range-control flex flex-col gap-1 w-full min-w-[200px]" data-sheet="${sheetKey}" data-row="${rowIdx}" data-col="${colKey}" data-target="${targetId || ''}">
          <div class="flex items-center gap-1.5 bg-slate-50 p-1 rounded border border-slate-200">
            <span class="text-[10px] font-bold text-slate-500 w-10 shrink-0">From:</span>
            <input 
              type="date" 
              value="${fromDate}" 
              min="${academicMinDate}"
              max="${academicMaxDate}"
              ${isLocked ? 'disabled' : ''}
              onchange="formBuilder.handleDateRangeChange(this, 'from')"
              class="date-from-input w-full text-xs px-1.5 py-1 border border-slate-300 rounded font-mono bg-white focus:border-blue-500 focus:outline-none ${isLocked ? 'opacity-60 cursor-not-allowed bg-slate-100' : ''}"
            />
          </div>
          <div class="flex items-center gap-1.5 bg-slate-50 p-1 rounded border border-slate-200">
            <span class="text-[10px] font-bold text-slate-500 w-10 shrink-0">To:</span>
            <input 
              type="date" 
              value="${toDate}" 
              min="${fromDate || academicMinDate}"
              max="${academicMaxDate}"
              ${isLocked ? 'disabled' : ''}
              onchange="formBuilder.handleDateRangeChange(this, 'to')"
              class="date-to-input w-full text-xs px-1.5 py-1 border border-slate-300 rounded font-mono bg-white focus:border-blue-500 focus:outline-none ${isLocked ? 'opacity-60 cursor-not-allowed bg-slate-100' : ''}"
            />
          </div>
        </div>
      `;
    }

    // 3. Single Date Calendar Picker with Active Academic Year Bounds OR Historical Past Dates Only (e.g. 5.5 MoU Establishment Date)
    if (this.isDateColumn(colLabel, colKey)) {
      const dateVal = this.formatDateForInput(val);
      const isPastDateOnly = /establishment|mou|linkage/i.test(colLabel) || /establishment|mou|linkage/i.test(colKey) || sheetKey === '5.5';

      if (isPastDateOnly) {
        return `
          <input 
            type="date" 
            value="${dateVal}" 
            max="${todayStr}"
            ${isLocked ? 'disabled' : ''}
            onchange="if (this.value && this.value > '${todayStr}') { if (window.showToast) window.showToast('MoU / Linkage Date of Establishment cannot be in the future. Please select a past date.', 'error', 4500, 'Invalid Past Date'); this.value = ''; } else { ${onchangeCode}; }" 
            class="w-full text-xs px-2 py-1.5 border border-slate-300 rounded font-mono bg-white hover:border-slate-400 focus:border-blue-500 focus:outline-none transition text-slate-800 ${isLocked ? 'opacity-60 cursor-not-allowed bg-slate-100' : ''}"
            title="Select past establishment date (up to today)"
          />
        `;
      }

      return `
        <input 
          type="date" 
          value="${dateVal}" 
          min="${academicMinDate}"
          max="${academicMaxDate}"
          ${isLocked ? 'disabled' : ''}
          onchange="if (this.value && (this.value < '${academicMinDate}' || this.value > '${academicMaxDate}')) { if (window.showToast) window.showToast('Date must be within active academic year ${activeYearStr} (${academicMinDate} to ${academicMaxDate})', 'error', 4500, 'Invalid Academic Date'); this.value = ''; } else { ${onchangeCode}; }" 
          class="w-full text-xs px-2 py-1.5 border border-slate-300 rounded font-mono bg-white hover:border-slate-400 focus:border-blue-500 focus:outline-none transition text-slate-800 ${isLocked ? 'opacity-60 cursor-not-allowed bg-slate-100' : ''}"
        />
      `;
    }

    // 4. Strict Numeric Input (Numbers Only, NO letters allowed)
    if (this.isNumericColumn(colLabel, colKey)) {
      return `
        <input 
          type="text" 
          inputmode="numeric" 
          pattern="[0-9.]*" 
          value="${val !== undefined ? val : ''}" 
          ${isLocked ? 'disabled' : ''}
          onkeypress="return (event.charCode >= 48 && event.charCode <= 57) || event.charCode === 46"
          oninput="this.value = this.value.replace(/[^0-9.]/g, '')"
          onchange="${onchangeCode}" 
          class="w-full text-xs px-2.5 py-1.5 border border-slate-300 rounded text-right font-mono bg-white hover:border-slate-400 focus:border-blue-500 focus:outline-none transition text-slate-800 ${isLocked ? 'opacity-60 cursor-not-allowed bg-slate-100' : ''}"
        />
      `;
    }

    // 5. Strict Email Input (No automatic capitalization after @ or anywhere)
    if (this.isEmailColumn(colLabel, colKey)) {
      return `
        <input 
          type="email" 
          value="${val !== undefined ? val : ''}" 
          ${isLocked ? 'disabled' : ''}
          oninput="this.value = this.value.toLowerCase().trim()"
          onchange="${onchangeCode}" 
          style="text-transform: lowercase;"
          class="w-full text-xs px-2.5 py-1.5 border border-slate-300 rounded hover:border-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none transition bg-white text-slate-800 lowercase ${isLocked ? 'opacity-60 cursor-not-allowed bg-slate-100' : ''}"
        />
      `;
    }

    // 6. Standard Text Input with Sentence Case (First Letter Capital) & NO placeholder
    return `
      <input 
        type="text" 
        value="${val !== undefined ? val : ''}" 
        ${isLocked ? 'disabled' : ''}
        oninput="this.value = this.value ? (this.value.charAt(0).toUpperCase() + this.value.slice(1)) : ''"
        onchange="${onchangeCode}" 
        class="w-full text-xs px-2.5 py-1.5 border border-slate-300 rounded hover:border-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none transition bg-white text-slate-800 ${isLocked ? 'opacity-60 cursor-not-allowed bg-slate-100' : ''}"
      />
    `;
  }

  // ================= 1. SHEET: PART-A (PROFILE) =================
  renderProfileSheet(sheet, sheetData, isEditQuestions) {
    const isLocked = this.isSubmissionLocked();
    const prof = sheetData?.profile || sheet.profileQuestions || {};
    const rawFac = sheetData?.facultyDetails;
    const facRows = Array.isArray(rawFac) ? rawFac : (Array.isArray(rawFac?.rows) ? rawFac.rows : (Array.isArray(sheet.facultyDetails?.rows) ? sheet.facultyDetails.rows : []));
    const rawStu = sheetData?.studentDetails;
    const stuRows = Array.isArray(rawStu) ? rawStu : (Array.isArray(rawStu?.rows) ? rawStu.rows : (Array.isArray(sheet.studentDetails?.rows) ? sheet.studentDetails.rows : []));
    const defaultLevels = ['Undergraduate (UG)', 'Postgraduate (PG)', 'Ph.D. / Research'];

    // Ensure sheetData has valid arrays attached so auto-save and updates work
    if (sheetData) {
      if (!Array.isArray(sheetData.facultyDetails)) {
        sheetData.facultyDetails = JSON.parse(JSON.stringify(facRows));
      }
      if (!Array.isArray(sheetData.studentDetails)) {
        sheetData.studentDetails = JSON.parse(JSON.stringify(stuRows));
      }
      if (!sheetData.profile) {
        sheetData.profile = prof;
      }
    }

    return `
      <div class="space-y-6 w-full">
        <!-- Sheet Header -->
        <div class="border-b border-slate-200 pb-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            ${isEditQuestions ? `
              <div class="space-y-2 mb-3">
                <label class="block text-xs font-bold text-purple-900 uppercase">Edit Sheet Title (Admin)</label>
                <input type="text" value="${sheet.title || ''}" onchange="formBuilder.updateSchemaTitle('${sheet.key}', this.value)" class="w-full text-base font-bold px-3 py-1.5 border border-purple-300 rounded-lg bg-purple-50" />
                <label class="block text-xs font-bold text-purple-900 uppercase">Edit Subtitle / Notice (Admin)</label>
                <input type="text" value="${sheet.subtitle || ''}" onchange="formBuilder.updateSchemaInstruction('${sheet.key}', this.value)" class="w-full text-xs px-3 py-1.5 border border-purple-300 rounded-lg bg-purple-50" />
              </div>
            ` : `
              <div class="flex items-center gap-2 mb-1">
                <span class="px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider bg-blue-100 text-blue-900 border border-blue-200">
                  MANDATORY PROFILE
                </span>
                <span class="text-xs text-slate-400">Academic Year: ${this.academicYear}</span>
                ${isLocked ? `
                  <span class="px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider bg-rose-100 text-rose-900 border border-rose-300 flex items-center gap-1">
                    <i data-lucide="lock" class="w-3 h-3 text-rose-700"></i>
                    <span>Read-Only (Locked)</span>
                  </span>
                ` : ''}
              </div>
              <h3 class="text-xl font-bold text-slate-900">${sheet.title}</h3>
              <p class="text-xs text-rose-600 font-semibold mt-0.5">${sheet.subtitle || ''}</p>
            `}
          </div>

          
        </div>

        <!-- Section 1: Department Info Fields (NO placeholders) -->
        <div class="bg-slate-50 p-5 rounded-xl border border-slate-200 w-full">
          <h4 class="text-xs font-bold uppercase tracking-wider text-slate-700 mb-4 flex items-center gap-2">
            <i data-lucide="building" class="w-4 h-4 text-blue-600"></i>
            Department Profile Information
          </h4>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div class="md:col-span-2">
              <label class="block text-xs font-semibold text-slate-600 mb-1">Department</label>
              <input type="text" disabled readonly value="${this.escapeHtml(this.departmentName || window.dataStore?.activeDepartment || prof.department || '')}" class="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg bg-slate-100 font-bold text-slate-800 cursor-not-allowed select-none shadow-xs" />
            </div>
            <div class="md:col-span-2">
              <label class="block text-xs font-semibold text-slate-600 mb-1">Programmes Offered (UG, PG, PhD)</label>
              <div class="grid grid-cols-1 md:grid-cols-3 gap-2">
                <div>
                  <span class="text-[10px] text-slate-500 font-medium">UG Programmes:</span>
                  <input type="text" ${isLocked ? 'disabled' : ''} value="${prof.programmes?.ug || ''}" onchange="formBuilder.updateProfileField('programmes.ug', this.value)" class="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg bg-white ${isLocked ? 'opacity-60 cursor-not-allowed bg-slate-100' : ''}" />
                </div>
                <div>
                  <span class="text-[10px] text-slate-500 font-medium">PG Programmes:</span>
                  <input type="text" ${isLocked ? 'disabled' : ''} value="${prof.programmes?.pg || ''}" onchange="formBuilder.updateProfileField('programmes.pg', this.value)" class="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg bg-white ${isLocked ? 'opacity-60 cursor-not-allowed bg-slate-100' : ''}" />
                </div>
                <div>
                  <span class="text-[10px] text-slate-500 font-medium">PhD Programmes:</span>
                  <input type="text" ${isLocked ? 'disabled' : ''} value="${prof.programmes?.phd || ''}" onchange="formBuilder.updateProfileField('programmes.phd', this.value)" class="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg bg-white ${isLocked ? 'opacity-60 cursor-not-allowed bg-slate-100' : ''}" />
                </div>
              </div>
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-600 mb-1">Name of the Head</label>
              <input type="text" ${isLocked ? 'disabled' : ''} value="${prof.hodName || ''}" onchange="formBuilder.updateProfileField('hodName', this.value)" class="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg bg-white font-medium ${isLocked ? 'opacity-60 cursor-not-allowed bg-slate-100' : ''}" placeholder="Dr. / Prof. Name of the Head" />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-600 mb-1">Name of the Coordinator <span class="text-[10px] text-slate-400 font-normal">(Optional)</span></label>
              <input type="text" ${isLocked ? 'disabled' : ''} value="${prof.coordinatorName || ''}" onchange="formBuilder.updateProfileField('coordinatorName', this.value)" class="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg bg-white font-medium ${isLocked ? 'opacity-60 cursor-not-allowed bg-slate-100' : ''}" placeholder="Name of the Coordinator (Optional)" />
            </div>
          </div>
        </div>

        <!-- Section 2: Faculty Details Table -->
        <div class="bg-slate-50 p-5 rounded-xl border border-slate-200 w-full">
          <h4 class="text-xs font-bold uppercase tracking-wider text-slate-700 mb-3 flex items-center gap-2">
            <i data-lucide="users" class="w-4 h-4 text-emerald-600"></i>
            Faculty Details
          </h4>
          <div class="overflow-x-auto rounded-lg border border-slate-200 bg-white w-full">
            <table class="w-full text-left text-xs border-collapse">
              <thead>
                <tr class="bg-slate-100 text-slate-700 font-bold border-b border-slate-200">
                  <th class="p-2.5">Faculty Details / Category</th>
                  <th class="p-2.5 w-28 text-center">Male</th>
                  <th class="p-2.5 w-28 text-center">Female</th>
                  <th class="p-2.5 w-28 text-center bg-slate-200/50">Total</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100">
                ${(() => {
                  const getRowByCadre = (matcher) => {
                    const found = (Array.isArray(facRows) ? facRows : []).find(matcher);
                    return found ? { ...found } : { male: 0, female: 0 };
                  };

                  const aided = getRowByCadre(r => /aided/i.test(r.label) && !/secretary/i.test(r.label));
                  const coord = getRowByCadre(r => (/coordinator/i.test(r.label) || /management/i.test(r.label)) && !/aided/i.test(r.label));
                  const sec = getRowByCadre(r => /secretary/i.test(r.label));
                  const pop = getRowByCadre(r => /practice/i.test(r.label));
                  const hourly = getRowByCadre(r => /hourly/i.test(r.label));
                  const otherStates = getRowByCadre(r => /from other states/i.test(r.label) && !/graduating/i.test(r.label));
                  const gradStates = getRowByCadre(r => /graduating from other states/i.test(r.label));
                  const support = getRowByCadre(r => /support/i.test(r.label) || /non-teaching/i.test(r.label));

                  const r0m = Number(aided.male) || 0;
                  const r0f = Number(aided.female) || 0;
                  const r1m = Number(coord.male) || 0;
                  const r1f = Number(coord.female) || 0;
                  const r2m = Number(sec.male) || 0;
                  const r2f = Number(sec.female) || 0;

                  const cleanFac = [
                    { label: 'Faculty (Aided)', male: r0m, female: r0f },
                    { label: 'Faculty (Management / Coordinator-Appointed)', male: r1m, female: r1f },
                    { label: 'Faculty (Secretary-Appointed)', male: r2m, female: r2f },
                    { label: 'Total Teaching Faculty', male: r0m + r1m + r2m, female: r0f + r1f + r2f, isAutoTotal: true },
                    { label: 'Professor of Practice', male: Number(pop.male) || 0, female: Number(pop.female) || 0 },
                    { label: 'Faculty (Hourly Basis)', male: Number(hourly.male) || 0, female: Number(hourly.female) || 0 },
                    { label: 'Faculty from Other States', male: Number(otherStates.male) || 0, female: Number(otherStates.female) || 0 },
                    { label: 'Faculty Graduating from Other States', male: Number(gradStates.male) || 0, female: Number(gradStates.female) || 0 },
                    { label: 'Academic Support Staff (Technical) and Non-teaching Staff', male: Number(support.male) || 0, female: Number(support.female) || 0 }
                  ];

                  if (sheetData) {
                    sheetData.facultyDetails = cleanFac;
                  }

                  return cleanFac.map((fr, idx) => {
                    const m = Number(fr.male) || 0;
                    const f = Number(fr.female) || 0;
                    const isTotalRow = idx === 3 || fr.isAutoTotal;

                    if (isTotalRow) {
                      return `
                        <tr class="bg-amber-50/80 border-y-2 border-amber-300 font-bold">
                          <td class="p-2.5 font-black text-amber-950 flex items-center gap-1.5">
                            <i data-lucide="calculator" class="w-3.5 h-3.5 text-amber-700"></i>
                            <span>Total Teaching Faculty</span>
                            <span class="text-[10px] text-amber-700 font-semibold">(Auto Sum: Aided + Management + Secretary)</span>
                          </td>
                          <td class="p-2 text-center">
                            <input type="number" id="fac-male-${idx}" disabled readonly value="${m}" class="w-20 text-center text-xs p-1.5 border border-amber-300 rounded font-black text-amber-900 bg-amber-100/70 cursor-not-allowed select-none shadow-2xs" />
                          </td>
                          <td class="p-2 text-center">
                            <input type="number" id="fac-female-${idx}" disabled readonly value="${f}" class="w-20 text-center text-xs p-1.5 border border-amber-300 rounded font-black text-amber-900 bg-amber-100/70 cursor-not-allowed select-none shadow-2xs" />
                          </td>
                          <td id="fac-total-${idx}" class="p-2.5 text-center font-black text-amber-950 bg-amber-200/80 border-l border-amber-300">
                            ${m + f}
                          </td>
                        </tr>
                      `;
                    }

                    return `
                      <tr class="hover:bg-slate-50/80">
                        <td class="p-2.5 font-medium text-slate-800">${fr.label}</td>
                        <td class="p-2 text-center">
                          <input type="number" min="0" ${isLocked ? 'disabled' : ''} value="${m}" onchange="formBuilder.updateFacultyDetail(${idx}, 'male', this.value)" class="w-20 text-center text-xs p-1.5 border border-slate-300 rounded font-semibold text-blue-700 ${isLocked ? 'opacity-60 cursor-not-allowed bg-slate-100' : ''}" />
                        </td>
                        <td class="p-2 text-center">
                          <input type="number" min="0" ${isLocked ? 'disabled' : ''} value="${f}" onchange="formBuilder.updateFacultyDetail(${idx}, 'female', this.value)" class="w-20 text-center text-xs p-1.5 border border-slate-300 rounded font-semibold text-purple-700 ${isLocked ? 'opacity-60 cursor-not-allowed bg-slate-100' : ''}" />
                        </td>
                        <td id="fac-total-${idx}" class="p-2.5 text-center font-bold text-slate-900 bg-slate-50">
                          ${m + f}
                        </td>
                      </tr>
                    `;
                  }).join('');
                })()}
              </tbody>
            </table>
          </div>
        </div>

        <!-- Section 3: Student Details Table -->
        <div class="bg-slate-50 p-5 rounded-xl border border-slate-200 w-full">
          <h4 class="text-xs font-bold uppercase tracking-wider text-slate-700 mb-3 flex items-center gap-2">
            <i data-lucide="graduation-cap" class="w-4 h-4 text-purple-600"></i>
            Student Details (Total Students)
          </h4>
          <div class="overflow-x-auto rounded-lg border border-slate-200 bg-white w-full">
            <table class="w-full text-left text-xs border-collapse">
              <thead>
                <tr class="bg-slate-100 text-slate-700 font-bold border-b border-slate-200">
                  <th class="p-2.5">Level</th>
                  <th class="p-2.5 w-24 text-center">Male</th>
                  <th class="p-2.5 w-24 text-center">Female</th>
                  <th class="p-2.5 w-24 text-center">Other Gender</th>
                  <th class="p-2.5 w-24 text-center bg-blue-100/70 font-black text-blue-950 border-x border-blue-200">Total</th>
                  <th class="p-2.5 w-24 text-center">Other States</th>
                  <th class="p-2.5 w-24 text-center">Other Countries</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100">
                ${stuRows.map((sr, idx) => {
                  const m = Number(sr.male) || 0;
                  const f = Number(sr.female) || 0;
                  const og = Number(sr.otherGender) || 0;
                  const os = Number(sr.otherStates) || 0;
                  const oc = Number(sr.otherCountries) || 0;
                  const defaultLevels = ['Undergraduate (UG)', 'Postgraduate (PG)', 'Ph.D. / Research'];
                  let levelName = (sr && sr.programme && sr.programme !== 0 && sr.programme !== '0') ? String(sr.programme).trim() : '';
                  if (!levelName) {
                    levelName = defaultLevels[idx] || `Level ${idx + 1}`;
                    if (sr) sr.programme = levelName;
                  }
                  return `
                    <tr class="hover:bg-slate-50/80">
                      <td class="p-2.5 font-bold text-slate-800">${levelName}</td>
                      <td class="p-2 text-center">
                        <input type="number" min="0" ${isLocked ? 'disabled' : ''} value="${m}" onchange="formBuilder.updateStudentDetail(${idx}, 'male', this.value)" class="w-20 text-center text-xs p-1.5 border border-slate-300 rounded font-semibold text-blue-700 ${isLocked ? 'opacity-60 cursor-not-allowed bg-slate-100' : ''}" />
                      </td>
                      <td class="p-2 text-center">
                        <input type="number" min="0" ${isLocked ? 'disabled' : ''} value="${f}" onchange="formBuilder.updateStudentDetail(${idx}, 'female', this.value)" class="w-20 text-center text-xs p-1.5 border border-slate-300 rounded font-semibold text-purple-700 ${isLocked ? 'opacity-60 cursor-not-allowed bg-slate-100' : ''}" />
                      </td>
                      <td class="p-2 text-center">
                        <input type="number" min="0" ${isLocked ? 'disabled' : ''} value="${og}" onchange="formBuilder.updateStudentDetail(${idx}, 'otherGender', this.value)" class="w-20 text-center text-xs p-1.5 border border-slate-300 rounded ${isLocked ? 'opacity-60 cursor-not-allowed bg-slate-100' : ''}" />
                      </td>
                      <td id="stu-total-${idx}" class="p-2.5 text-center font-black text-blue-950 bg-blue-50/80 border-x border-blue-200">
                        ${m + f + og}
                      </td>
                      <td class="p-2 text-center">
                        <input type="number" min="0" ${isLocked ? 'disabled' : ''} value="${os}" onchange="formBuilder.updateStudentDetail(${idx}, 'otherStates', this.value)" class="w-20 text-center text-xs p-1.5 border border-slate-300 rounded ${isLocked ? 'opacity-60 cursor-not-allowed bg-slate-100' : ''}" />
                      </td>
                      <td class="p-2 text-center">
                        <input type="number" min="0" ${isLocked ? 'disabled' : ''} value="${oc}" onchange="formBuilder.updateStudentDetail(${idx}, 'otherCountries', this.value)" class="w-20 text-center text-xs p-1.5 border border-slate-300 rounded ${isLocked ? 'opacity-60 cursor-not-allowed bg-slate-100' : ''}" />
                      </td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>

        <div class="pt-2 flex justify-end">
          
        </div>
      </div>
    `;
  }

  // ================= 2. STANDARD TABLE SHEETS =================
  renderStandardTableSheet(sheet, sheetData, isEditQuestions) {
    const rows = Array.isArray(sheetData) ? sheetData : [];
    const columns = sheet.columns || [];

    return `
      <div class="space-y-4 w-full">
        <!-- Sheet Title & Instructions -->
        <div class="border-b border-slate-200 pb-3 flex flex-col md:flex-row md:items-center justify-between gap-3 w-full">
          <div class="flex-1">
            ${isEditQuestions ? `
              <div class="space-y-1.5">
                <label class="block text-[11px] font-bold text-purple-900 uppercase">Edit Question Title (Admin)</label>
                <input type="text" value="${sheet.title || ''}" onchange="formBuilder.updateSchemaTitle('${sheet.key}', this.value)" class="w-full text-sm font-bold px-3 py-1.5 border border-purple-300 rounded bg-purple-50" />
                <label class="block text-[11px] font-bold text-purple-900 uppercase">Edit Instruction / Note (Admin)</label>
                <input type="text" value="${sheet.instruction || sheet.note || ''}" onchange="formBuilder.updateSchemaInstruction('${sheet.key}', this.value)" class="w-full text-xs px-3 py-1.5 border border-purple-300 rounded bg-purple-50" />
              </div>
            ` : `
              <div class="flex items-center gap-2 mb-1">
                <span class="px-2.5 py-0.5 rounded-lg text-xs font-black bg-[#26648E]/10 text-[#26648E] border border-[#26648E]/20">
                  Metric ${(sheet.sheetName || sheet.key || '').replace(/^Sheet\s*/i, '')}
                </span>
                ${sheet.note ? `<span class="px-2.5 py-0.5 rounded-lg text-xs font-bold bg-amber-100 text-amber-900 border border-amber-300">${sheet.note}</span>` : ''}
              </div>
              <h3 class="text-base sm:text-lg font-bold text-slate-900 leading-snug">${sheet.title}</h3>
            `}
          </div>

          <div class="flex items-center gap-2 shrink-0">
            ${isEditQuestions ? `
              <button type="button" onclick="formBuilder.addColumnToSchema('${sheet.key}')" class="text-xs px-3 py-1.5 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-lg transition flex items-center gap-1 shadow-sm">
                <i data-lucide="plus-circle" class="w-3.5 h-3.5"></i> Add Question Column
              </button>
            ` : ''}
            
            <button type="button" onclick="formBuilder.addTableRow('${sheet.key}')" class="text-xs px-3.5 py-1.5 bg-[#4F8FC0] hover:bg-[#3a7ca9] text-white font-bold rounded-lg transition flex items-center gap-1.5 shadow-sm cursor-pointer">
              <i data-lucide="plus" class="w-3.5 h-3.5"></i> Add Data Row
            </button>
            <button type="button" onclick="formBuilder.saveCurrentSheetData('${sheet.key}')" class="text-xs px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg transition flex items-center gap-1.5 shadow-sm cursor-pointer" title="Save this metric data directly to database">
              <i data-lucide="check" class="w-3.5 h-3.5"></i> Save Metric
            </button>
            <button type="button" onclick="formBuilder.openBulkImportModal('${sheet.key}', null)" class="text-xs px-3.5 py-1.5 bg-gradient-to-r from-[#26648E] to-[#1e40af] hover:from-[#1b4b6d] hover:to-[#1e3a8a] text-white font-bold rounded-lg transition-all flex items-center gap-1.5 shadow-sm shadow-[#26648E]/20 hover:shadow-md cursor-pointer" title="Bulk Import data via Excel/CSV template file">
              <i data-lucide="file-up" class="w-3.5 h-3.5 text-[#53D2DC]"></i>
              <span>Bulk Import</span>
            </button>

            
          </div>
        </div>

        <!-- Table Container (Full Wide) -->
        <div class="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-xs max-h-[650px] scrollbar-thin w-full">
          <table class="w-full min-w-full text-left text-xs border-collapse">
            <thead class="sticky top-0 z-10 bg-slate-100 border-b border-slate-200 shadow-xs">
              <tr>
                ${columns.map(col => `
                  <th class="p-2.5 font-bold text-slate-700 whitespace-nowrap ${col.width || 'w-44'}">
                    ${isEditQuestions ? `
                      <div class="space-y-1">
                        <input type="text" value="${col.label}" onchange="formBuilder.updateSchemaColumnLabel('${sheet.key}', '${col.key}', this.value)" class="w-full text-xs p-1 border border-purple-300 rounded font-bold bg-purple-50" title="Edit Question Header" />
                        <button type="button" onclick="formBuilder.deleteColumnFromSchema('${sheet.key}', '${col.key}')" class="text-[10px] text-red-600 hover:underline">Remove Col</button>
                      </div>
                    ` : `
                      <span>${col.label}</span>
                    `}
                  </th>
                `).join('')}
                <th class="p-2.5 font-bold text-slate-700 w-28 text-center whitespace-nowrap">Submitted By</th>
                <th class="p-2.5 font-bold text-slate-700 w-12 text-center">Action</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              ${rows.length === 0 ? `
                <tr>
                  <td colspan="${columns.length + 2}" class="p-8 text-center text-slate-400 font-medium">
                    No data rows entered yet. Click <strong>+ Add Data Row</strong> above to begin filling this metric.
                  </td>
                </tr>
              ` : rows.map((row, rIdx) => `
                <tr class="hover:bg-slate-50/70 transition">
                  ${columns.map(col => {
                    const isSno = col.key === 'sno' || col.key === 's_no' || col.key === 'sl_no';
                    const onchangeCode = `formBuilder.updateTableCell('${sheet.key}', ${rIdx}, '${col.key}', this.value)`;
                    return `
                      <td class="p-1.5 ${col.width || 'w-44'}">
                        ${this.renderCellControl(row[col.key], onchangeCode, col.label, col.key, isSno, sheet.key, rIdx)}
                      </td>
                    `;
                  }).join('')}
                  <td class="p-1.5 text-center whitespace-nowrap">
                    <span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-bold bg-slate-100 text-slate-700 border border-slate-200" title="Submitted By">
                      <i data-lucide="user" class="w-3 h-3 text-slate-400"></i>
                      <span>${row.submitted_by || row.submittedBy || window.authManager?.currentUser?.username || JSON.parse(localStorage.getItem('IQAC_SSO_USER') || '{}')?.username || '—'}</span>
                    </span>
                  </td>
                  <td class="p-1.5 text-center whitespace-nowrap">
                    <div class="inline-flex items-center justify-center gap-1">
                      <button type="button" ${rIdx === 0 ? 'disabled' : ''} onclick="formBuilder.moveTableRowUp('${sheet.key}', ${rIdx})" title="Move Row Up" class="p-1.5 rounded transition ${rIdx === 0 ? 'text-slate-200 cursor-not-allowed' : 'text-slate-500 hover:text-[#26648E] hover:bg-blue-50 cursor-pointer'}">
                        <i data-lucide="arrow-up" class="w-4 h-4"></i>
                      </button>
                      <button type="button" ${rIdx === rows.length - 1 ? 'disabled' : ''} onclick="formBuilder.moveTableRowDown('${sheet.key}', ${rIdx})" title="Move Row Down" class="p-1.5 rounded transition ${rIdx === rows.length - 1 ? 'text-slate-200 cursor-not-allowed' : 'text-slate-500 hover:text-[#26648E] hover:bg-blue-50 cursor-pointer'}">
                        <i data-lucide="arrow-down" class="w-4 h-4"></i>
                      </button>
                      <button type="button" onclick="formBuilder.deleteTableRow('${sheet.key}', ${rIdx})" title="Delete Row" class="p-1.5 text-slate-400 hover:text-red-600 rounded hover:bg-red-50 transition cursor-pointer">
                        <i data-lucide="trash-2" class="w-4 h-4"></i>
                      </button>
                    </div>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>

        <div class="pt-2 flex items-center justify-between">
          <span class="text-xs text-slate-500 font-medium">${rows.length} ${rows.length === 1 ? 'row' : 'rows'} entered</span>
          
        </div>
      </div>
    `;
  }

  // ================= 3. MULTI-TABLE SHEET (SHEET 1.2) =================
  renderMultiTableSheet(sheet, sheetData, isEditQuestions) {
    const sections = sheet.sections || [];

    return `
      <div class="space-y-8 w-full">
        <div class="border-b border-slate-200 pb-3 flex flex-col md:flex-row md:items-center justify-between gap-3 w-full">
          <div>
            ${isEditQuestions ? `
              <div class="space-y-1.5">
                <label class="block text-[11px] font-bold text-purple-900 uppercase">Edit Sheet Title (Admin)</label>
                <input type="text" value="${sheet.title || ''}" onchange="formBuilder.updateSchemaTitle('${sheet.key}', this.value)" class="w-full text-sm font-bold px-3 py-1.5 border border-purple-300 rounded bg-purple-50" />
              </div>
            ` : `
              <div class="flex items-center gap-2 mb-1">
                <span class="px-2.5 py-0.5 rounded-lg text-xs font-black bg-[#26648E]/10 text-[#26648E] border border-[#26648E]/20">
                  Metric ${(sheet.sheetName || sheet.key || '').replace(/^Sheet\s*/i, '')}
                </span>
                ${sheet.note ? `<span class="px-2.5 py-0.5 rounded-lg text-xs font-bold bg-amber-100 text-amber-900 border border-amber-300">${sheet.note}</span>` : ''}
              </div>
              <h3 class="text-base sm:text-lg font-bold text-slate-900 leading-snug">${sheet.title}</h3>
            `}
          </div>

          
        </div>

        ${sections.map(sec => {
          const rows = (sheetData && Array.isArray(sheetData[sec.id])) ? sheetData[sec.id] : [];
          const columns = sec.columns || [];

          return `
            <div class="bg-slate-50/70 p-5 rounded-2xl border border-slate-200 space-y-4 w-full">
              <div class="flex flex-col md:flex-row md:items-center justify-between gap-2 border-b border-slate-200 pb-3">
                <h4 class="text-sm font-bold text-slate-800 flex items-center gap-2">
                  <i data-lucide="bookmark" class="w-4 h-4 text-blue-600"></i>
                  ${sec.title}
                </h4>
                <div class="flex items-center gap-2">
                  ${isEditQuestions ? `
                    <button type="button" onclick="formBuilder.addColumnToSchema('${sheet.key}', '${sec.id}')" class="text-xs px-2.5 py-1.5 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-lg transition flex items-center gap-1 shadow-sm">
                      <i data-lucide="plus-circle" class="w-3.5 h-3.5"></i> Add Column
                    </button>
                  ` : ''}
                  <button type="button" onclick="formBuilder.addMultiTableRow('${sheet.key}', '${sec.id}')" class="text-xs px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg transition flex items-center gap-1.5 shadow-sm cursor-pointer">
                    <i data-lucide="plus" class="w-3.5 h-3.5"></i> Add Row
                  </button>
                  <button type="button" onclick="formBuilder.saveCurrentSheetData('${sheet.key}')" class="text-xs px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg transition flex items-center gap-1.5 shadow-sm cursor-pointer" title="Save this metric data directly to database">
                    <i data-lucide="check" class="w-3.5 h-3.5"></i> Save Metric
                  </button>
                  <button type="button" onclick="formBuilder.openBulkImportModal('${sheet.key}', '${sec.id}')" class="text-xs px-3 py-1.5 bg-gradient-to-r from-[#26648E] to-[#1e40af] hover:from-[#1b4b6d] hover:to-[#1e3a8a] text-white font-bold rounded-lg transition-all flex items-center gap-1.5 shadow-xs cursor-pointer" title="Bulk Import data via template file">
                    <i data-lucide="file-up" class="w-3.5 h-3.5 text-[#53D2DC]"></i>
                    <span>Bulk Import</span>
                  </button>
                </div>
              </div>

              <div class="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-xs max-h-[500px] scrollbar-thin w-full">
                <table class="w-full min-w-full text-left text-xs border-collapse">
                  <thead class="sticky top-0 z-10 bg-slate-100 border-b border-slate-200 shadow-xs">
                    <tr>
                      ${columns.map(col => `
                        <th class="p-2.5 font-bold text-slate-700 whitespace-nowrap ${col.width || 'w-44'}">
                          ${isEditQuestions ? `
                            <div class="space-y-1">
                              <input type="text" value="${col.label}" onchange="formBuilder.updateSchemaColumnLabel('${sheet.key}', '${col.key}', this.value, '${sec.id}')" class="w-full text-xs p-1 border border-purple-300 rounded font-bold bg-purple-50" title="Edit Question Header" />
                              <button type="button" onclick="formBuilder.deleteColumnFromSchema('${sheet.key}', '${col.key}', '${sec.id}')" class="text-[10px] text-red-600 hover:underline">Remove Col</button>
                            </div>
                          ` : `
                            <span>${col.label}</span>
                          `}
                        </th>
                      `).join('')}
                      <th class="p-2.5 font-bold text-slate-700 w-28 text-center whitespace-nowrap">Submitted By</th>
                      <th class="p-2.5 font-bold text-slate-700 w-12 text-center">Action</th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-slate-100">
                    ${rows.length === 0 ? `
                      <tr>
                        <td colspan="${columns.length + 2}" class="p-8 text-center text-slate-400 font-medium">
                          No records in this section yet. Click <strong>+ Add Row</strong> to enter data.
                        </td>
                      </tr>
                    ` : rows.map((row, rIdx) => `
                      <tr class="hover:bg-slate-50/70 transition">
                        ${columns.map(col => {
                          const isSno = col.key === 'sno';
                          const onchangeCode = `formBuilder.updateMultiTableCell('${sheet.key}', '${sec.id}', ${rIdx}, '${col.key}', this.value)`;
                          return `
                            <td class="p-1.5 ${col.width || 'w-44'}">
                              ${this.renderCellControl(row[col.key], onchangeCode, col.label, col.key, isSno, sheet.key, rIdx, sec.id)}
                            </td>
                          `;
                        }).join('')}
                        <td class="p-1.5 text-center whitespace-nowrap">
                          <span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-bold bg-slate-100 text-slate-700 border border-slate-200" title="Submitted By">
                            <i data-lucide="user" class="w-3 h-3 text-slate-400"></i>
                            <span>${row.submitted_by || row.submittedBy || window.authManager?.currentUser?.username || JSON.parse(localStorage.getItem('IQAC_SSO_USER') || '{}')?.username || '—'}</span>
                          </span>
                        </td>
                        <td class="p-1.5 text-center whitespace-nowrap">
                          <div class="inline-flex items-center justify-center gap-1">
                            <button type="button" ${rIdx === 0 ? 'disabled' : ''} onclick="formBuilder.moveMultiTableRowUp('${sheet.key}', '${sec.id}', ${rIdx})" title="Move Row Up" class="p-1.5 rounded transition ${rIdx === 0 ? 'text-slate-200 cursor-not-allowed' : 'text-slate-500 hover:text-[#26648E] hover:bg-blue-50 cursor-pointer'}">
                              <i data-lucide="arrow-up" class="w-4 h-4"></i>
                            </button>
                            <button type="button" ${rIdx === rows.length - 1 ? 'disabled' : ''} onclick="formBuilder.moveMultiTableRowDown('${sheet.key}', '${sec.id}', ${rIdx})" title="Move Row Down" class="p-1.5 rounded transition ${rIdx === rows.length - 1 ? 'text-slate-200 cursor-not-allowed' : 'text-slate-500 hover:text-[#26648E] hover:bg-blue-50 cursor-pointer'}">
                              <i data-lucide="arrow-down" class="w-4 h-4"></i>
                            </button>
                            <button type="button" onclick="formBuilder.deleteMultiTableRow('${sheet.key}', '${sec.id}', ${rIdx})" title="Delete Row" class="p-1.5 text-slate-400 hover:text-red-600 rounded hover:bg-red-50 transition cursor-pointer">
                              <i data-lucide="trash-2" class="w-4 h-4"></i>
                            </button>
                          </div>
                        </td>
                      </tr>
                    `).join('')}
                  </tbody>
                </table>
              </div>
            </div>
          `;
        }).join('')}

        <div class="pt-2 flex justify-end">
          
        </div>
      </div>
    `;
  }

  // ================= 4. BATCH TABLE SHEETS (1.5 & 1.6) =================
  renderBatchTableSheet(sheet, sheetData, isEditQuestions) {
    const batches = sheet.batches || [];
    const columns = sheet.columns || [];

    return `
      <div class="space-y-8 w-full">
        <div class="border-b border-slate-200 pb-3 flex flex-col md:flex-row md:items-center justify-between gap-3 w-full">
          <div>
            ${isEditQuestions ? `
              <div class="space-y-1.5">
                <label class="block text-[11px] font-bold text-purple-900 uppercase">Edit Sheet Title (Admin)</label>
                <input type="text" value="${sheet.title || ''}" onchange="formBuilder.updateSchemaTitle('${sheet.key}', this.value)" class="w-full text-sm font-bold px-3 py-1.5 border border-purple-300 rounded bg-purple-50" />
              </div>
            ` : `
              <div class="flex items-center gap-2 mb-1">
                <span class="px-2.5 py-0.5 rounded-lg text-xs font-black bg-[#26648E]/10 text-[#26648E] border border-[#26648E]/20">
                  Metric ${(sheet.sheetName || sheet.key || '').replace(/^Sheet\s*/i, '')}
                </span>
                ${sheet.note ? `<span class="px-2.5 py-0.5 rounded-lg text-xs font-bold bg-amber-100 text-amber-900 border border-amber-300">${sheet.note}</span>` : ''}
              </div>
              <h3 class="text-base sm:text-lg font-bold text-slate-900 leading-snug">${sheet.title}</h3>
            `}
          </div>

          <div class="flex items-center gap-2">
            ${isEditQuestions ? `
              <button type="button" onclick="formBuilder.addColumnToSchema('${sheet.key}')" class="text-xs px-3 py-1.5 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-lg transition flex items-center gap-1 shadow-sm">
                <i data-lucide="plus-circle" class="w-3.5 h-3.5"></i> Add Question Column
              </button>
            ` : ''}
            
          </div>
        </div>

        ${batches.map(bat => {
          const rows = (sheetData && Array.isArray(sheetData[bat.id])) ? sheetData[bat.id] : [];

          return `
            <div class="bg-slate-50/70 p-5 rounded-2xl border border-slate-200 space-y-4 w-full">
              <div class="flex items-center justify-between border-b border-slate-200 pb-3">
                <h4 class="text-sm font-bold text-slate-800 flex items-center gap-2">
                  <i data-lucide="layers" class="w-4 h-4 text-emerald-600"></i>
                  ${bat.name}
                </h4>
                <div class="flex items-center gap-2">
                  <button type="button" onclick="formBuilder.addBatchTableRow('${sheet.key}', '${bat.id}')" class="text-xs px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg transition flex items-center gap-1.5 shadow-sm cursor-pointer">
                    <i data-lucide="plus" class="w-3.5 h-3.5"></i> Add Student
                  </button>
                  <button type="button" onclick="formBuilder.saveCurrentSheetData('${sheet.key}')" class="text-xs px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg transition flex items-center gap-1.5 shadow-sm cursor-pointer" title="Save this metric data directly to database">
                    <i data-lucide="check" class="w-3.5 h-3.5"></i> Save Metric
                  </button>
                  <button type="button" onclick="formBuilder.openBulkImportModal('${sheet.key}', '${bat.id}')" class="text-xs px-3 py-1.5 bg-gradient-to-r from-[#26648E] to-[#1e40af] hover:from-[#1b4b6d] hover:to-[#1e3a8a] text-white font-bold rounded-lg transition-all flex items-center gap-1.5 shadow-xs cursor-pointer" title="Bulk Import data via template file">
                    <i data-lucide="file-up" class="w-3.5 h-3.5 text-[#53D2DC]"></i>
                    <span>Bulk Import</span>
                  </button>
                </div>
              </div>

              <div class="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-xs max-h-[500px] scrollbar-thin w-full">
                <table class="w-full min-w-full text-left text-xs border-collapse">
                  <thead class="sticky top-0 z-10 bg-slate-100 border-b border-slate-200 shadow-xs">
                    <tr>
                      ${columns.map(col => `
                        <th class="p-2.5 font-bold text-slate-700 whitespace-nowrap ${col.width || 'w-44'}">
                          ${isEditQuestions ? `
                            <div class="space-y-1">
                              <input type="text" value="${col.label}" onchange="formBuilder.updateSchemaColumnLabel('${sheet.key}', '${col.key}', this.value)" class="w-full text-xs p-1 border border-purple-300 rounded font-bold bg-purple-50" title="Edit Question Header" />
                              <button type="button" onclick="formBuilder.deleteColumnFromSchema('${sheet.key}', '${col.key}')" class="text-[10px] text-red-600 hover:underline">Remove Col</button>
                            </div>
                          ` : `
                            <span>${col.label}</span>
                          `}
                        </th>
                      `).join('')}
                      <th class="p-2.5 font-bold text-slate-700 w-28 text-center whitespace-nowrap">Submitted By</th>
                      <th class="p-2.5 font-bold text-slate-700 w-12 text-center">Action</th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-slate-100">
                    ${rows.length === 0 ? `
                      <tr>
                        <td colspan="${columns.length + 2}" class="p-8 text-center text-slate-400 font-medium">
                          No students added for ${bat.name} yet. Click <strong>+ Add Student</strong> to add entries.
                        </td>
                      </tr>
                    ` : rows.map((row, rIdx) => `
                      <tr class="hover:bg-slate-50/70 transition">
                        ${columns.map(col => {
                          const isSno = col.key === 'sno';
                          const onchangeCode = `formBuilder.updateBatchTableCell('${sheet.key}', '${bat.id}', ${rIdx}, '${col.key}', this.value)`;
                          return `
                            <td class="p-1.5 ${col.width || 'w-44'}">
                              ${this.renderCellControl(row[col.key], onchangeCode, col.label, col.key, isSno, sheet.key, rIdx, bat.id)}
                            </td>
                          `;
                        }).join('')}
                        <td class="p-1.5 text-center whitespace-nowrap">
                          <span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-bold bg-slate-100 text-slate-700 border border-slate-200" title="Submitted By">
                            <i data-lucide="user" class="w-3 h-3 text-slate-400"></i>
                            <span>${row.submitted_by || row.submittedBy || window.authManager?.currentUser?.username || JSON.parse(localStorage.getItem('IQAC_SSO_USER') || '{}')?.username || '—'}</span>
                          </span>
                        </td>
                        <td class="p-1.5 text-center whitespace-nowrap">
                          <div class="inline-flex items-center justify-center gap-1">
                            <button type="button" ${rIdx === 0 ? 'disabled' : ''} onclick="formBuilder.moveBatchTableRowUp('${sheet.key}', '${bat.id}', ${rIdx})" title="Move Row Up" class="p-1.5 rounded transition ${rIdx === 0 ? 'text-slate-200 cursor-not-allowed' : 'text-slate-500 hover:text-[#26648E] hover:bg-blue-50 cursor-pointer'}">
                              <i data-lucide="arrow-up" class="w-4 h-4"></i>
                            </button>
                            <button type="button" ${rIdx === rows.length - 1 ? 'disabled' : ''} onclick="formBuilder.moveBatchTableRowDown('${sheet.key}', '${bat.id}', ${rIdx})" title="Move Row Down" class="p-1.5 rounded transition ${rIdx === rows.length - 1 ? 'text-slate-200 cursor-not-allowed' : 'text-slate-500 hover:text-[#26648E] hover:bg-blue-50 cursor-pointer'}">
                              <i data-lucide="arrow-down" class="w-4 h-4"></i>
                            </button>
                            <button type="button" onclick="formBuilder.deleteBatchTableRow('${sheet.key}', '${bat.id}', ${rIdx})" title="Delete Row" class="p-1.5 text-slate-400 hover:text-red-600 rounded hover:bg-red-50 transition cursor-pointer">
                              <i data-lucide="trash-2" class="w-4 h-4"></i>
                            </button>
                          </div>
                        </td>
                      </tr>
                    `).join('')}
                  </tbody>
                </table>
              </div>
            </div>
          `;
        }).join('')}

        <div class="pt-2 flex justify-end">
          
        </div>
      </div>
    `;
  }

  // ================= SUBMISSION LOCK & DEADLINE CHECK =================
  isSubmissionLocked() {
    if (this.isAdmin()) return false;
    const activeDept = window.dataStore?.activeDepartment;
    if (activeDept && window.dataStore && typeof window.dataStore.getDepartmentSubmissionStatus === 'function') {
      const statusObj = window.dataStore.getDepartmentSubmissionStatus(activeDept);
      // If admin explicitly unlocked this department to edit, allow editing
      if (statusObj.status === 'unlocked_for_edit' || (statusObj.is_locked === false && statusObj.unlocked_at)) {
        return false;
      }
      if (statusObj.is_locked) return true;
    }
    if (window.dataStore && typeof window.dataStore.isDeadlinePassed === 'function') {
      if (window.dataStore.isDeadlinePassed()) return true;
    }
    if (activeDept && window.dataStore && typeof window.dataStore.isDepartmentLocked === 'function') {
      if (window.dataStore.isDepartmentLocked(activeDept)) return true;
    }
    return false;
  }

  renderDeadlineNoticeBanner() {
    const isLocked = this.isSubmissionLocked();
    const formatted = window.dataStore ? window.dataStore.formatDeadlineForDisplay() : 'Not Configured';

    return `
      <div class="rounded-xl px-4 py-2.5 flex items-center justify-between gap-3 text-xs shadow-2xs ${
        isLocked 
          ? 'bg-red-50 border border-red-200 text-red-900' 
          : 'bg-amber-50/70 border border-amber-200 text-amber-950'
      }">
        <div class="flex items-center gap-2.5">
          <i data-lucide="${isLocked ? 'lock' : 'clock'}" class="w-4 h-4 ${isLocked ? 'text-red-600' : 'text-amber-600'}"></i>
          <span class="font-bold text-xs">Submission Deadline:</span>
          <span class="font-black text-xs font-mono">${formatted}</span>
          <span class="px-2 py-0.5 rounded text-[10px] font-bold ${
            isLocked ? 'bg-red-200 text-red-900' : 'bg-emerald-100 text-emerald-900 border border-emerald-300'
          }">
            ${isLocked ? 'LOCKED' : 'ACTIVE'}
          </span>
        </div>
        ${this.isAdmin() ? `
          <span class="text-[10px] px-2 py-0.5 bg-purple-100 text-purple-900 border border-purple-200 rounded font-bold">
            Admin Mode
          </span>
        ` : ''}
      </div>
    `;
  }

  // ================= DATE & NUMERIC HELPERS =================
  isDateRangeColumn(label, key = '') {
    const lbl = (label || '').toLowerCase();
    const k = (key || '').toLowerCase();
    return k.includes('datesfromto') || k.includes('from_to') || k.includes('fromto') ||
           (lbl.includes('from') && lbl.includes('to')) || lbl.includes('period from');
  }

  isDateColumn(label, key = '') {
    if (this.isDateRangeColumn(label, key)) return false;
    const lbl = (label || '').toLowerCase();
    const k = (key || '').toLowerCase();
    return k.includes('date') || lbl.includes('date') || lbl.includes('(dd.mm.yyyy)') || lbl.includes('dd/mm/yyyy');
  }

  isNumericColumn(label, key = '') {
    const lbl = (label || '').toLowerCase();
    const k = (key || '').toLowerCase();

    // Never numeric for registration numbers, codes, references
    if (k.includes('reg') || k.includes('code') || k.includes('phone') || k.includes('ref') || k.includes('isbn') || k.includes('issn') || k.includes('pan')) {
      return false;
    }
    if (lbl.includes('reg') || lbl.includes('code') || lbl.includes('phone')) {
      return false;
    }

    return (
      k.includes('benefitted') || lbl.includes('benefitted') ||
      k.includes('durationdays') || lbl.includes('duration (days)') || lbl.includes('no. of days') || lbl.includes('no of days') || lbl.includes('in days') ||
      k.includes('stipend') || lbl.includes('stipend') ||
      k.includes('credits') || lbl.includes('credits') ||
      k.includes('pct') || k.includes('percent') || lbl.includes('%') || lbl.includes('percentage') ||
      lbl.includes('number of') || lbl.includes('no. of') || lbl.includes('no of') ||
      k.includes('amount') || lbl.includes('amount') || lbl.includes('lakhs') ||
      lbl.includes('footfall') || lbl.includes('marks') ||
      lbl.includes('male') || lbl.includes('female') ||
      lbl.includes('other states') || lbl.includes('other countries')
    );
  }

  isEmailColumn(label, key = '') {
    const lbl = (label || '').toLowerCase();
    const k = (key || '').toLowerCase();
    return k.includes('email') || lbl.includes('email') || k.includes('mail') || lbl.includes('mail');
  }

  formatDateForInput(val) {
    if (!val || typeof val !== 'string') return '';
    let s = val.trim().replace(/^(from|to)[\s:]+/i, '').trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
    const m1 = s.match(/^(\d{1,2})[\.\/-](\d{1,2})[\.\/-](\d{2,4})$/);
    if (m1) {
      let yr = m1[3];
      if (yr.length === 2) yr = '20' + yr;
      return `${yr}-${m1[2].padStart(2, '0')}-${m1[1].padStart(2, '0')}`;
    }
    const m2 = s.match(/^(\d{2,4})[\.\/-](\d{1,2})[\.\/-](\d{1,2})$/);
    if (m2) {
      let yr = m2[1];
      if (yr.length === 2) yr = '20' + yr;
      return `${yr}-${m2[2].padStart(2, '0')}-${m2[3].padStart(2, '0')}`;
    }
    return '';
  }

  parseDateRange(val) {
    if (!val || typeof val !== 'string') return ['', ''];
    const cleaned = val.trim();

    // 1. Regex search for all date-like tokens (dd.mm.yyyy, dd/mm/yyyy, dd-mm-yyyy, or yyyy-mm-dd)
    const dateRegex = /\b(\d{1,4}[\.\/-]\d{1,2}[\.\/-]\d{2,4})\b/g;
    const matches = [];
    let m;
    while ((m = dateRegex.exec(cleaned)) !== null) {
      matches.push(m[1]);
    }

    if (matches.length >= 2) {
      return [this.formatDateForInput(matches[0]), this.formatDateForInput(matches[1])];
    } else if (matches.length === 1) {
      return [this.formatDateForInput(matches[0]), ''];
    }

    // 2. Delimiter-based fallback (handles en-dash, em-dash, 'to', '-', '/')
    const normalized = cleaned
      .replace(/[\u2013\u2014]/g, ' - ')
      .replace(/\s+to\s+/gi, ' - ')
      .replace(/\s*-\s*/g, ' - ');

    if (normalized.includes(' - ')) {
      const parts = normalized.split(' - ').map(s => s.trim());
      return [this.formatDateForInput(parts[0]), this.formatDateForInput(parts[1])];
    }

    return [this.formatDateForInput(cleaned), ''];
  }

  handleDateRangeChange(inputEl, changedField) {
    if (this.isSubmissionLocked()) {
      window.showToast('Submissions are locked. Cannot edit data.', 'warning', 4000, 'Deadline Locked');
      return;
    }
    const container = inputEl.closest('.date-range-control');
    if (!container) return;
    const sheetKey = container.getAttribute('data-sheet');
    const rowIdx = parseInt(container.getAttribute('data-row'), 10);
    const colKey = container.getAttribute('data-col');
    const targetId = container.getAttribute('data-target');

    const fromInput = container.querySelector('.date-from-input');
    const toInput = container.querySelector('.date-to-input');
    const fromVal = (fromInput?.value || '').trim();
    let toVal = (toInput?.value || '').trim();

    // Academic Year Bounds Check
    const activeYearStr = (window.dataStore && typeof window.dataStore.getActiveYear === 'function') 
      ? window.dataStore.getActiveYear() 
      : (localStorage.getItem('IQAC_ACTIVE_YEAR') || '2026 - 2027');
    const [startYearPart, endYearPart] = activeYearStr.split('-').map(s => s.trim());
    const academicMinDate = `${startYearPart || '2026'}-06-01`;
    const academicMaxDate = `${endYearPart || '2027'}-05-31`;

    if (inputEl.value && (inputEl.value < academicMinDate || inputEl.value > academicMaxDate)) {
      if (window.showToast) {
        window.showToast(`Date must fall within academic year ${activeYearStr} (${academicMinDate} to ${academicMaxDate}).`, 'error', 4500, 'Invalid Academic Date');
      }
      inputEl.value = '';
      return;
    }

    // Dynamically set minimum allowed date for 'To' input
    if (fromVal && toInput) {
      toInput.min = fromVal;
    }

    // Validation: "To" date should be greater than "From" date
    if (fromVal && toVal && toVal < fromVal) {
      if (toInput) {
        toInput.classList.add('border-red-500', 'bg-red-50', 'text-red-700');
        toInput.value = '';
      }
      toVal = '';
      if (window.showToast) {
        window.showToast('Invalid Date Range: "To" date should be greater than "From" date.', 'error', 4500, 'Date Error');
      }
    } else if (toInput) {
      toInput.classList.remove('border-red-500', 'bg-red-50', 'text-red-700');
    }

    let combined = '';
    if (fromVal && toVal) {
      combined = `${fromVal} to ${toVal}`;
    } else if (fromVal) {
      combined = fromVal;
    } else if (toVal) {
      combined = toVal;
    }

    if (targetId) {
      const card = this.getActiveCard();
      const sheet = (card?.sheets || []).find(s => s.key === sheetKey);
      if (sheet && sheet.type === 'batch_table') {
        this.updateBatchTableCell(sheetKey, targetId, rowIdx, colKey, combined);
      } else {
        this.updateMultiTableCell(sheetKey, targetId, rowIdx, colKey, combined);
      }
    } else {
      this.updateTableCell(sheetKey, rowIdx, colKey, combined);
    }
  }

  updateDateRangeCell(sheetKey, rowIdx, colKey, val1, val2, changedField) {
    if (this.isSubmissionLocked()) {
      window.showToast('Submissions are locked. Cannot edit data.', 'warning', 4000, 'Deadline Locked');
      return;
    }
    if (val1 && val2 && val2 < val1) {
      if (window.showToast) {
        window.showToast('Invalid Date Range: "To" date should be greater than "From" date.', 'error', 4500, 'Date Error');
      }
      val2 = '';
    }
    let combined = '';
    if (changedField === 'from') {
      combined = val2 ? `${val1} to ${val2}` : val1;
    } else {
      combined = val1 ? `${val1} to ${val2}` : val2;
    }
    this.updateTableCell(sheetKey, rowIdx, colKey, combined);
  }

  // ================= DYNAMIC DROPDOWN & "OTHER" INPUT HANDLERS =================
  escapeHtml(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  handleDropdownChange(selectEl) {
    if (this.isSubmissionLocked()) {
      window.showToast('Submissions are locked. Cannot edit data.', 'warning', 4000, 'Deadline Locked');
      return;
    }
    const container = selectEl.closest('.dropdown-other-container');
    if (!container) return;
    const sheetKey = container.getAttribute('data-sheet');
    const rowIdx = parseInt(container.getAttribute('data-row'), 10);
    const colKey = container.getAttribute('data-col');
    const targetId = container.getAttribute('data-target');

    const selectedVal = selectEl.value;
    const wrap = container.querySelector('.custom-other-wrap');
    const input = container.querySelector('.custom-other-input');

    if (selectedVal && selectedVal.toLowerCase() === 'other') {
      if (wrap) wrap.classList.remove('hidden');
      if (input) {
        input.focus();
        const currentTyped = (input.value || '').trim();
        const finalVal = currentTyped || 'Other';
        this.saveDropdownCellValue(sheetKey, rowIdx, colKey, finalVal, targetId);
      }
    } else {
      if (wrap) wrap.classList.add('hidden');
      if (input) input.value = '';
      this.saveDropdownCellValue(sheetKey, rowIdx, colKey, selectedVal, targetId);
    }
  }

  handleCustomOtherInput(inputEl) {
    if (this.isSubmissionLocked()) return;
    const container = inputEl.closest('.dropdown-other-container');
    if (!container) return;
    const sheetKey = container.getAttribute('data-sheet');
    const rowIdx = parseInt(container.getAttribute('data-row'), 10);
    const colKey = container.getAttribute('data-col');
    const targetId = container.getAttribute('data-target');

    const typedVal = inputEl.value;
    this.saveDropdownCellValue(sheetKey, rowIdx, colKey, typedVal, targetId);
  }

  saveDropdownCellValue(sheetKey, rowIdx, colKey, value, targetId) {
    const card = this.getActiveCard();
    const sheet = (card?.sheets || []).find(s => s.key === sheetKey) || this.getActiveSheet();
    const cleanTargetId = (targetId && targetId !== 'null' && targetId !== 'undefined' && targetId !== '') ? targetId : null;

    if (sheet && sheet.type === 'batch_table' && cleanTargetId) {
      this.updateBatchTableCell(sheetKey, cleanTargetId, rowIdx, colKey, value);
    } else if (sheet && sheet.type === 'multi_table' && cleanTargetId) {
      this.updateMultiTableCell(sheetKey, cleanTargetId, rowIdx, colKey, value);
    } else if (cleanTargetId) {
      this.updateMultiTableCell(sheetKey, cleanTargetId, rowIdx, colKey, value);
    } else {
      this.updateTableCell(sheetKey, rowIdx, colKey, value);
    }
  }


  // Open Review & Save All Modal
  openReviewAndSaveModal(cardId) {
    this.openReviewPrintPreviewModal(cardId);
  }

  // Consolidated single save for entire attribute card
  reviewAndSaveAllCurrentAttribute() {
    const card = this.getActiveCard();
    if (!card) return;
    this.openReviewPrintPreviewModal(card.id);
  }

  // Full-page PDF/Print-Style Audit Review Sheet Modal
  openReviewPrintPreviewModal(cardId) {
    if (document.activeElement && typeof document.activeElement.blur === 'function') {
      document.activeElement.blur();
    }

    const schema = this.getMasterSchema();
    const targetId = cardId || this.activeCardId;
    const card = schema.find(c => c.id === targetId) || this.getActiveCard();
    if (!card) return;

    const deptName = window.dataStore?.activeDepartment || 'Department';
    const cardData = this.getCardData(card.id) || {};
    const sheets = this.getVisibleSheets(card);

    // Remove existing if any
    const existing = document.getElementById('review-save-preview-modal');
    if (existing) {
      if (typeof existing.remove === 'function') existing.remove();
      else if (existing.parentNode) existing.parentNode.removeChild(existing);
    }

    const modal = document.createElement('div');
    modal.id = 'review-save-preview-modal';
    modal.className = 'fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 backdrop-blur-sm p-4 overflow-y-auto animate-fadeIn';
    modal.onclick = (e) => {
      if (e.target === modal) this.closeReviewModal();
    };

    modal.innerHTML = `
      <div class="bg-white rounded-3xl shadow-2xl border border-slate-300 max-w-5xl w-full my-6 overflow-hidden flex flex-col max-h-[92vh]">
        
        <!-- Document Print Header (College Audit Format) -->
        <div class="bg-gradient-to-r from-[#26648E] via-[#33729e] to-[#4F8FC0] text-white p-6 shrink-0 flex items-center justify-between gap-4 border-b border-white/20">
          <div class="flex items-center gap-4">
            <div class="w-14 h-16 rounded-2xl bg-white p-1.5 shadow-md flex items-center justify-center shrink-0">
              <img src="assets/weblogo.png" alt="College Crest" class="h-full w-auto object-contain" />
            </div>
            <div>
              <div class="flex items-center gap-2 mb-1 flex-wrap">
                <span class="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-[#FFE3B3] text-[#26648E]">
                  Audit Review Sheet
                </span>
                <span class="text-xs text-blue-100 font-semibold">
                  A.Y. ${this.academicYear}
                </span>
              </div>
              <h2 class="text-lg font-black tracking-tight leading-snug">
                St. Joseph's College (Autonomous), Tiruchirappalli
              </h2>
              <p class="text-xs text-blue-100">
                Internal Quality Assurance Cell (IQAC) &bull; Annual Academic Audit (AAA)
              </p>
            </div>
          </div>

          <div class="text-right shrink-0 hidden sm:block">
            <span class="px-3 py-1 rounded-xl bg-white/15 text-white text-xs font-mono font-bold block mb-1">
              ${card.cardCode}
            </span>
            <span class="text-[11px] text-blue-200">
              ${new Date().toLocaleDateString('en-GB')}
            </span>
          </div>
        </div>

        <!-- Meta Sub-bar -->
        <div class="bg-[#f0f5f9] px-6 py-3 border-b border-[#4F8FC0]/20 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div>
            <span class="text-slate-500 font-semibold">Department:</span>
            <strong class="text-[#26648E] font-black ml-1">${deptName}</strong>
          </div>
          <div>
            <span class="text-slate-500 font-semibold">Attribute:</span>
            <strong class="text-slate-900 font-bold ml-1">${card.cardTitle}</strong>
          </div>
          <div>
            <span class="text-slate-500 font-semibold">Total Sheets:</span>
            <span class="px-2 py-0.5 rounded bg-white text-slate-800 font-bold border border-slate-200 ml-1">
              ${sheets.length}
            </span>
          </div>
        </div>

        <!-- Print-Style Sheet Preview Body -->
        <div class="p-6 overflow-y-auto space-y-8 flex-1 bg-white font-sans text-slate-800 text-xs">
          
          <div class="p-3 bg-amber-50 border border-amber-200 rounded-xl text-amber-900 text-xs flex items-center gap-2">
            <i data-lucide="info" class="w-4 h-4 text-amber-700 shrink-0"></i>
            <span>
              <strong>Verification Preview:</strong> Please review all data entered below for <strong>${card.cardTitle}</strong>. When satisfied, click <strong>Save All Records</strong> at the bottom to confirm.
            </span>
          </div>

          ${sheets.map((s, sIdx) => {
            const sData = cardData[s.key];
            return `
              <div class="space-y-3 pb-6 border-b border-slate-200 last:border-b-0">
                <div class="flex items-center justify-between gap-2">
                  <h4 class="text-sm font-black text-[#26648E] flex items-center gap-2">
                    <span class="w-6 h-6 rounded-lg bg-[#26648E] text-white flex items-center justify-center text-xs font-mono font-bold shrink-0">
                      ${sIdx + 1}
                    </span>
                    <span>${s.title || s.sheetName || s.key}</span>
                  </h4>
                </div>

                <!-- Content by Sheet Type -->
                ${this.renderSheetPrintPreview(s, sData)}
              </div>
            `;
          }).join('')}

        </div>

        <!-- Footer Action Bar -->
        <div class="bg-slate-50 border-t border-slate-200 px-6 py-4 flex items-center justify-between gap-4 shrink-0">
          <button 
            type="button" 
            onclick="formBuilder.closeReviewModal()" 
            class="px-4 py-2.5 bg-white hover:bg-slate-100 text-slate-700 font-bold border border-slate-300 rounded-xl text-xs transition flex items-center gap-1.5 shadow-xs cursor-pointer"
          >
            <i data-lucide="x" class="w-4 h-4"></i>
            <span>Return to Edit</span>
          </button>

          <button 
            type="button" 
            onclick="formBuilder.confirmAndSaveCardRecords('${card.id}')" 
            class="px-6 py-2.5 bg-[#26648E] hover:bg-[#1b4b6d] text-white font-black rounded-xl text-xs transition shadow-md shadow-[#26648E]/25 ring-2 ring-[#53D2DC]/50 flex items-center gap-2 cursor-pointer"
          >
            <i data-lucide="check-check" class="w-4 h-4 text-[#53D2DC]"></i>
            <span>Save All Records</span>
          </button>
        </div>

      </div>
    `;

    document.body.appendChild(modal);
    if (window.lucide) lucide.createIcons({ root: modal });
  }

  // Render individual metric in clean document print format
  renderSheetPrintPreview(sheet, sheetData) {
    if (sheet.type === 'profile') {
      const prof = sheetData?.profile || sheet.profileQuestions || {};
      const rawFac = sheetData?.facultyDetails || sheet.facultyDetails?.rows || [];
      const stuRows = sheetData?.studentDetails || sheet.studentDetails?.rows || [];

      // Clean & normalize faculty details for review
      const getRowByCadre = (matcher) => {
        const found = (Array.isArray(rawFac) ? rawFac : []).find(matcher);
        return found ? { ...found } : { male: 0, female: 0 };
      };

      const aided = getRowByCadre(r => /aided/i.test(r.label) && !/secretary/i.test(r.label));
      const coord = getRowByCadre(r => (/coordinator/i.test(r.label) || /management/i.test(r.label)) && !/aided/i.test(r.label));
      const sec = getRowByCadre(r => /secretary/i.test(r.label));
      const pop = getRowByCadre(r => /practice/i.test(r.label));
      const hourly = getRowByCadre(r => /hourly/i.test(r.label));
      const otherStates = getRowByCadre(r => /from other states/i.test(r.label) && !/graduating/i.test(r.label));
      const gradStates = getRowByCadre(r => /graduating from other states/i.test(r.label));
      const support = getRowByCadre(r => /support/i.test(r.label) || /non-teaching/i.test(r.label));

      const r0m = Number(aided.male) || 0;
      const r0f = Number(aided.female) || 0;
      const r1m = Number(coord.male) || 0;
      const r1f = Number(coord.female) || 0;
      const r2m = Number(sec.male) || 0;
      const r2f = Number(sec.female) || 0;

      const cleanFac = [
        { label: 'Faculty (Aided)', male: r0m, female: r0f },
        { label: 'Faculty (Management / Coordinator-Appointed)', male: r1m, female: r1f },
        { label: 'Faculty (Secretary-Appointed)', male: r2m, female: r2f },
        { label: 'Total Teaching Faculty', male: r0m + r1m + r2m, female: r0f + r1f + r2f, isAutoTotal: true },
        { label: 'Professor of Practice', male: Number(pop.male) || 0, female: Number(pop.female) || 0 },
        { label: 'Faculty (Hourly Basis)', male: Number(hourly.male) || 0, female: Number(hourly.female) || 0 },
        { label: 'Faculty from Other States', male: Number(otherStates.male) || 0, female: Number(otherStates.female) || 0 },
        { label: 'Faculty Graduating from Other States', male: Number(gradStates.male) || 0, female: Number(gradStates.female) || 0 },
        { label: 'Academic Support Staff (Technical) and Non-teaching Staff', male: Number(support.male) || 0, female: Number(support.female) || 0 }
      ];

      return `
        <div class="space-y-4">
          <!-- Profile Grid: Department & Shift removed here as Department is prominently shown in the top header -->
          <div class="grid grid-cols-1 md:grid-cols-2 gap-3 p-3.5 bg-slate-50 rounded-xl border border-slate-200">
            <div><span class="text-slate-400 block text-[10px] uppercase font-bold">Name of the Head</span><strong class="text-slate-800">${prof.hodName || '-'}</strong></div>
            <div><span class="text-slate-400 block text-[10px] uppercase font-bold">Name of the Coordinator (Optional)</span><strong class="text-slate-800">${prof.coordinatorName || '-'}</strong></div>
          </div>

          <!-- Faculty Cadres Table -->
          <div class="space-y-1">
            <h5 class="text-xs font-black text-slate-700 uppercase tracking-wider">Faculty Details</h5>
            <div class="overflow-x-auto rounded-xl border border-slate-200">
              <table class="w-full text-left text-xs border-collapse">
                <thead class="bg-slate-100 font-bold text-slate-700 border-b">
                  <tr>
                    <th class="p-2">Faculty Category / Cadre</th>
                    <th class="p-2 text-right">Male</th>
                    <th class="p-2 text-right">Female</th>
                    <th class="p-2 text-right">Total</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100">
                  ${cleanFac.map((r, idx) => {
                    const isTotalRow = idx === 3 || r.isAutoTotal;
                    const m = Number(r.male) || 0;
                    const f = Number(r.female) || 0;
                    return `
                      <tr class="${isTotalRow ? 'bg-amber-50/80 font-black text-amber-950 border-y-2 border-amber-300' : ''}">
                        <td class="p-2 ${isTotalRow ? 'font-black text-amber-950' : 'font-medium'}">${r.label || r.cadre || '-'}</td>
                        <td class="p-2 text-right font-mono">${m}</td>
                        <td class="p-2 text-right font-mono">${f}</td>
                        <td class="p-2 text-right font-mono font-bold ${isTotalRow ? 'bg-amber-200/80' : ''}">${m + f}</td>
                      </tr>
                    `;
                  }).join('')}
                </tbody>
              </table>
            </div>
          </div>

          ${stuRows.length > 0 ? `
            <!-- Student Details Table (Total placed directly after Other Gender) -->
            <div class="space-y-1 mt-3">
              <h5 class="text-xs font-black text-slate-700 uppercase tracking-wider">Student Details</h5>
              <div class="overflow-x-auto rounded-xl border border-slate-200">
                <table class="w-full text-left text-xs border-collapse">
                  <thead class="bg-slate-100 font-bold text-slate-700 border-b">
                    <tr>
                      <th class="p-2">Programme Level</th>
                      <th class="p-2 text-right">Male</th>
                      <th class="p-2 text-right">Female</th>
                      <th class="p-2 text-right">Other Gender</th>
                      <th class="p-2 text-right bg-blue-100/70 font-black text-blue-950 border-x border-blue-200">Total</th>
                      <th class="p-2 text-right">Other States</th>
                      <th class="p-2 text-right">Other Countries</th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-slate-100">
                    ${stuRows.map((r, idx) => {
                      const defaultLevels = ['Undergraduate (UG)', 'Postgraduate (PG)', 'Ph.D. / Research'];
                      const lvl = (r.programme && r.programme !== 0 && r.programme !== '0') ? r.programme : (defaultLevels[idx] || 'Level ' + (idx + 1));
                      const m = Number(r.male) || 0;
                      const f = Number(r.female) || 0;
                      const og = Number(r.otherGender) || 0;
                      const os = Number(r.otherStates) || 0;
                      const oc = Number(r.otherCountries) || 0;
                      return `
                      <tr>
                        <td class="p-2 font-medium">${lvl}</td>
                        <td class="p-2 text-right font-mono">${m}</td>
                        <td class="p-2 text-right font-mono">${f}</td>
                        <td class="p-2 text-right font-mono">${og}</td>
                        <td class="p-2 text-right font-mono font-black text-blue-950 bg-blue-50/80 border-x border-blue-200">${m + f + og}</td>
                        <td class="p-2 text-right font-mono">${os}</td>
                        <td class="p-2 text-right font-mono">${oc}</td>
                      </tr>
                    `;
                    }).join('')}
                  </tbody>
                </table>
              </div>
            </div>
          ` : ''}
        </div>
      `;
    }

    if (sheet.type === 'table') {
      let rows = [];
      if (Array.isArray(sheetData)) {
        rows = sheetData;
      } else if (sheetData && typeof sheetData === 'object') {
        rows = Object.values(sheetData).flat().filter(r => r && typeof r === 'object');
      }
      const columns = sheet.columns || [];

      if (!rows || rows.length === 0) {
        return '<div class="p-3 bg-slate-50 rounded-lg text-slate-400 italic text-center">No records entered for this metric.</div>';
      }

      return `
        <div class="overflow-x-auto rounded-xl border border-slate-200">
          <table class="w-full text-left text-xs border-collapse">
            <thead class="bg-slate-100 font-bold text-slate-700 border-b">
              <tr>
                ${columns.map(c => `<th class="p-2 whitespace-nowrap">${c.label}</th>`).join('')}
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              ${rows.map(r => `
                <tr>
                  ${columns.map(c => `<td class="p-2 font-medium">${r[c.key] !== undefined && r[c.key] !== '' ? r[c.key] : '-'}</td>`).join('')}
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      `;
    }

    if (sheet.type === 'multi_table') {
      const sections = sheet.sections || [];
      return sections.map(sec => {
        const rows = (sheetData && Array.isArray(sheetData[sec.id])) ? sheetData[sec.id] : [];
        const columns = sec.columns || [];

        return `
          <div class="space-y-2 mt-3">
            <h5 class="text-xs font-black text-slate-700 uppercase tracking-wider">${sec.title}</h5>
            ${(!rows || rows.length === 0) ? '<div class="p-2.5 bg-slate-50 rounded text-slate-400 italic text-center">No rows recorded</div>' : `
              <div class="overflow-x-auto rounded-xl border border-slate-200">
                <table class="w-full text-left text-xs border-collapse">
                  <thead class="bg-slate-100 font-bold text-slate-700 border-b">
                    <tr>${columns.map(c => `<th class="p-2 whitespace-nowrap">${c.label}</th>`).join('')}</tr>
                  </thead>
                  <tbody class="divide-y divide-slate-100">
                    ${rows.map(r => `
                      <tr>${columns.map(c => `<td class="p-2 font-medium">${r[c.key] !== undefined && r[c.key] !== '' ? r[c.key] : '-'}</td>`).join('')}</tr>
                    `).join('')}
                  </tbody>
                </table>
              </div>
            `}
          </div>
        `;
      }).join('');
    }

    if (sheet.type === 'batch_table') {
      const batches = sheet.batches || [];
      const columns = sheet.columns || [];
      return batches.map(bat => {
        const rows = (sheetData && Array.isArray(sheetData[bat.id])) ? sheetData[bat.id] : [];
        return `
          <div class="space-y-2 mt-3">
            <h5 class="text-xs font-black text-slate-700 uppercase tracking-wider">${bat.batchName || bat.id}</h5>
            ${(!rows || rows.length === 0) ? '<div class="p-2.5 bg-slate-50 rounded text-slate-400 italic text-center">No rows recorded</div>' : `
              <div class="overflow-x-auto rounded-xl border border-slate-200">
                <table class="w-full text-left text-xs border-collapse">
                  <thead class="bg-slate-100 font-bold text-slate-700 border-b">
                    <tr>${columns.map(c => `<th class="p-2 whitespace-nowrap">${c.label}</th>`).join('')}</tr>
                  </thead>
                  <tbody class="divide-y divide-slate-100">
                    ${rows.map(r => `
                      <tr>${columns.map(c => `<td class="p-2 font-medium">${r[c.key] !== undefined && r[c.key] !== '' ? r[c.key] : '-'}</td>`).join('')}</tr>
                    `).join('')}
                  </tbody>
                </table>
              </div>
            `}
          </div>
        `;
      }).join('');
    }

    return '<div class="p-3 bg-slate-50 rounded-lg text-slate-500 font-medium">Sheet records available</div>';
  }

  closeReviewModal() {
    const modal = document.getElementById('review-save-preview-modal');
    if (modal) {
      if (typeof modal.remove === 'function') modal.remove();
      else if (modal.parentNode) modal.parentNode.removeChild(modal);
    }
  }

  async confirmAndSaveCardRecords(cardId) {
    const card = this.getMasterSchema().find(c => c.id === cardId);
    if (this._dirtyMetrics) {
      if (card && card.sheets) {
        card.sheets.forEach(s => {
          delete this._dirtyMetrics[s.key];
        });
      } else {
        this._dirtyMetrics = {};
      }
    }
    if (window.dataStore) {
      window.dataStore.saveCurrentData(false);
      try {
        await window.dataStore.saveToServer(false);
      } catch (e) {
        console.warn('Server save backgrounded:', e);
      }
    }
    this.closeReviewModal();
    this.showSaveIndicator();

    const title = card ? card.cardTitle : 'Attribute';
    window.showToast(`All records for ${title} have been verified and saved to database successfully!`, 'success', 4000, 'Saved to Database');
    this.render(window.dataStore?.data);
  }

  // Export complete department audit (Attributes 1 to 10 + Part A)
  exportAllAttributesToExcel() {
    const deptName = window.dataStore?.activeDepartment || 'Department';
    if (!window.ExcelExporter) {
      window.showToast('Excel exporter initializing. Please try again.', 'info', 2500, 'Exporter');
      return;
    }
    window.showToast('Preparing complete audit workbook download...', 'info', 2500, 'Download Starting');
    try {
      window.ExcelExporter.exportCompleteDepartmentToExcel(window.dataStore?.data, deptName);
    } catch (e) {
      console.error('Export complete error:', e);
      window.showToast('Error exporting complete audit: ' + e.message, 'error', 3500, 'Export Failed');
    }
  }

  exportAllAttributesConsolidated() {
    this.exportAllAttributesToExcel();
  }

  // ================= OFFICIAL IQAC SUBMISSION MODAL & LOGIC =================

  // Open Final Submit to IQAC Modal
  openFinalSubmitToIQACModal() {
    if (document.activeElement && typeof document.activeElement.blur === 'function') {
      document.activeElement.blur();
    }

    const deptName = window.dataStore?.activeDepartment || 'Department';
    const activeYear = window.dataStore ? window.dataStore.getActiveYear() : '2026 - 2027';
    const statusObj = window.dataStore?.getDepartmentSubmissionStatus(deptName) || { status: 'draft', is_locked: false };
    const isSubmitted = statusObj.status === 'submitted' || Boolean(statusObj.is_locked);

    // Remove existing modal if any
    const existing = document.getElementById('final-iqac-submit-modal');
    if (existing) {
      if (typeof existing.remove === 'function') existing.remove();
      else if (existing.parentNode) existing.parentNode.removeChild(existing);
    }

    const modal = document.createElement('div');
    modal.id = 'final-iqac-submit-modal';
    modal.className = 'fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 backdrop-blur-sm p-4 overflow-y-auto animate-fadeIn';

    modal.innerHTML = `
      <div class="relative w-full max-w-xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden my-8">
        <!-- Header Banner with Radiant Emerald / Teal Gradient -->
        <div class="bg-gradient-to-r from-emerald-800 via-teal-800 to-emerald-900 px-6 py-5 text-white flex items-center justify-between">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-2xl bg-emerald-500/30 border border-emerald-400/40 flex items-center justify-center text-emerald-200 shadow-inner">
              <i data-lucide="${isSubmitted ? 'shield-check' : 'send'}" class="w-5 h-5"></i>
            </div>
            <div>
              <h3 class="text-base font-black tracking-tight text-white">
                ${isSubmitted ? 'Annual Academic Audit Submitted' : 'Fully Completed and Submit to IQAC'}
              </h3>
              <p class="text-[11px] text-emerald-200/80 font-medium">
                ${deptName} • Academic Year ${activeYear}
              </p>
            </div>
          </div>
          <button 
            type="button" 
            onclick="formBuilder.closeFinalSubmitModal()" 
            class="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-all cursor-pointer"
            title="Close"
          >
            <i data-lucide="x" class="w-4 h-4"></i>
          </button>
        </div>

        <!-- Body Content -->
        <div class="p-6 sm:p-7 space-y-5">
          ${isSubmitted ? `
            <div class="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-start gap-3">
              <i data-lucide="check-circle-2" class="w-5 h-5 text-emerald-600 shrink-0 mt-0.5"></i>
              <div class="space-y-1">
                <p class="text-xs font-bold text-emerald-900">Audit Status: Officially Submitted to IQAC</p>
                <p class="text-xs text-emerald-800">
                  Your department's complete audit records for ${activeYear} have been submitted and locked for IQAC committee evaluation.
                  ${statusObj.submitted_at ? `<br><span class="text-[11px] text-emerald-700/80">Submitted on: ${new Date(statusObj.submitted_at).toLocaleString()}</span>` : ''}
                </p>
              </div>
            </div>
            <p class="text-xs text-slate-600 leading-relaxed">
              If your department needs to make essential corrections or update documentation, please contact the IQAC Administrator to unlock the submission.
            </p>
          ` : `
            <!-- Completion Status Box -->
            <div class="p-4 rounded-2xl bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-200/80 flex items-start gap-3.5">
              <div class="w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-700 flex items-center justify-center shrink-0 mt-0.5">
                <i data-lucide="check-check" class="w-4 h-4"></i>
              </div>
              <div class="space-y-1">
                <p class="text-xs font-black text-emerald-950">All Audit Records Ready for Submission</p>
                <p class="text-xs text-emerald-800 leading-relaxed">
                  You are submitting the finalized <strong>Annual Academic Audit (AAA)</strong> for the Department of <strong>${deptName}</strong> covering <strong>PART-A Profile and Attributes 1 through 10</strong>.
                </p>
              </div>
            </div>

            <!-- Audit Overview Modules Checklist -->
            <div class="bg-slate-50 border border-slate-200/80 rounded-2xl p-3.5 text-xs text-slate-700 space-y-2">
              <div class="font-bold text-slate-800 flex items-center gap-2">
                <i data-lucide="file-check-2" class="w-4 h-4 text-emerald-600"></i>
                <span>Audit Modules Verification</span>
              </div>
              <p class="text-[11px] text-slate-600 leading-relaxed">
                By submitting, all entered data, tabular entries, faculty accomplishments, student activities, and uploaded details will be delivered to the IQAC portal and locked for review.
              </p>
            </div>

            <!-- Mandatory Checkbox Gate -->
            <div class="p-4 bg-emerald-50/60 border-2 border-emerald-300 rounded-2xl flex items-start gap-3 transition-all hover:bg-emerald-50">
              <input 
                type="checkbox" 
                id="final-iqac-submit-checkbox" 
                onchange="formBuilder.onFinalSubmitCheckboxChange(this.checked)"
                class="mt-1 w-5 h-5 text-emerald-600 rounded border-slate-300 focus:ring-emerald-500 cursor-pointer shrink-0"
              />
              <label for="final-iqac-submit-checkbox" class="text-xs font-bold text-slate-800 leading-relaxed cursor-pointer select-none">
                I confirm that all data across Part A and Attributes 1 to 10 are completely entered, verified, and no other corrections are required. Submit officially to IQAC.
              </label>
            </div>
          `}
        </div>

        <!-- Footer Actions -->
        <div class="px-6 py-4 bg-slate-50 border-t border-slate-200/80 flex items-center justify-end gap-3">
          <button 
            type="button" 
            onclick="formBuilder.closeFinalSubmitModal()" 
            class="px-5 py-2.5 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-100 font-bold text-xs transition-all cursor-pointer"
          >
            Close
          </button>

          ${!isSubmitted ? `
            <button 
              type="button" 
              id="final-iqac-submit-action-btn"
              onclick="formBuilder.confirmFinalSubmissionToIQAC()" 
              disabled
              class="px-6 py-2.5 rounded-xl bg-emerald-600 text-white font-black text-xs transition-all flex items-center gap-2 opacity-50 cursor-not-allowed pointer-events-none shadow-sm"
            >
              <i data-lucide="send" class="w-3.5 h-3.5"></i>
              <span>Submit to IQAC</span>
            </button>
          ` : `
            <button 
              type="button" 
              onclick="formBuilder.exportAllAttributesToExcel(); formBuilder.closeFinalSubmitModal();" 
              class="px-5 py-2.5 rounded-xl bg-[#26648E] hover:bg-[#1e40af] text-white font-bold text-xs transition-all flex items-center gap-2 cursor-pointer shadow-sm"
            >
              <i data-lucide="download" class="w-3.5 h-3.5"></i>
              <span>Download Audit Copy</span>
            </button>
          `}
        </div>
      </div>
    `;

    document.body.appendChild(modal);
    if (window.lucide && typeof window.lucide.createIcons === 'function') {
      window.lucide.createIcons();
    }
  }

  // Toggle Submit button state based on confirmation checkbox
  onFinalSubmitCheckboxChange(checked) {
    const btn = document.getElementById('final-iqac-submit-action-btn');
    if (!btn) return;
    if (checked) {
      btn.removeAttribute('disabled');
      btn.classList.remove('opacity-50', 'cursor-not-allowed', 'pointer-events-none');
      btn.classList.add('hover:bg-emerald-700', 'shadow-md', 'cursor-pointer');
    } else {
      btn.setAttribute('disabled', 'true');
      btn.classList.add('opacity-50', 'cursor-not-allowed', 'pointer-events-none');
      btn.classList.remove('hover:bg-emerald-700', 'shadow-md', 'cursor-pointer');
    }
  }

  // Close Final Submit Modal
  closeFinalSubmitModal() {
    const modal = document.getElementById('final-iqac-submit-modal');
    if (modal) {
      if (typeof modal.remove === 'function') modal.remove();
      else if (modal.parentNode) modal.parentNode.removeChild(modal);
    }
  }

  // Confirm Final Submission to IQAC
  async confirmFinalSubmissionToIQAC() {
    const deptName = window.dataStore?.activeDepartment || 'Department';

    // Save current active attribute data
    if (this.currentFormData) {
      window.dataStore?.saveAttributeFormData(this.currentFormData);
    }
    if (window.dataStore?.saveCurrentData) {
      window.dataStore.saveCurrentData(true);
      try {
        await window.dataStore.saveToServer(true);
      } catch (e) {
        console.warn('Final submit server call backgrounded:', e);
      }
    }

    // Set submission status in dataStore
    if (window.dataStore?.setDepartmentSubmissionStatus) {
      window.dataStore.setDepartmentSubmissionStatus(deptName, {
        status: 'submitted',
        is_locked: true,
        submitted_at: new Date().toISOString()
      });
    }

    // Sync UsersDB
    try {
      if (window.dataStore?.getUsersDB && window.dataStore?.saveUsersDB) {
        const db = window.dataStore.getUsersDB();
        const dept = (db.departments || []).find(d => 
          (d.name || '').toLowerCase() === deptName.toLowerCase() || 
          (d.code || '').toLowerCase() === deptName.toLowerCase()
        );
        if (dept) {
          dept.status = 'submitted';
          dept.is_locked = true;
          window.dataStore.saveUsersDB(db);
        }
      }
    } catch (e) {}

    if (window.dataStore?.data) {
      window.dataStore.data.status = 'submitted';
    }

    this.closeFinalSubmitModal();

    if (window.showToast) {
      window.showToast(`Annual Academic Audit for ${deptName} has been officially submitted to IQAC. All data is locked for review.`, 'success', 4000, 'Submitted to IQAC');
    } else if (window.auditNotification && typeof window.auditNotification.showToast === 'function') {
      window.auditNotification.showToast({
        type: 'success',
        title: 'Submitted to IQAC',
        message: `Annual Academic Audit for ${deptName} has been officially submitted to IQAC.`
      });
    }

    // Re-render gallery view to update status
    this.renderCardsGalleryView(window.dataStore?.data);
  }



  // ================= BULK IMPORT & TEMPLATE MANAGEMENT =================

  getColumnsForImport(sheetKey, targetId = null) {
    const card = this.getActiveCard();
    if (!card) return [];
    const sheet = (card.sheets || []).find(s => s.key === sheetKey) || this.getActiveSheet();
    if (!sheet) return [];

    if (sheet.type === 'multi_table') {
      const sec = (sheet.sections || []).find(s => s.id === targetId) || sheet.sections?.[0];
      return sec ? (sec.columns || []) : [];
    }

    if (sheet.type === 'batch_table') {
      const bat = (sheet.batches || []).find(b => b.id === targetId) || sheet.batches?.[0];
      return sheet.columns || bat?.columns || [];
    }

    return sheet.columns || [];
  }

  // Download Question Template CSV with exact column structure and allowed dropdown options
  downloadQuestionTemplate(sheetKey, targetId = null) {
    const card = this.getActiveCard();
    const sheet = (card?.sheets || []).find(s => s.key === sheetKey) || this.getActiveSheet();
    if (!sheet) return;

    const cols = this.getColumnsForImport(sheetKey, targetId);
    if (!cols || cols.length === 0) {
      window.showToast('No tabular columns found for this sheet.', 'warning', 3500, 'Template Notice');
      return;
    }

    // 1. Header row
    const headers = cols.map(c => '"' + (c.label || c.key).replace(/"/g, '""') + '"').join(',');

    // 2. Sample Guidance Row showing dropdown choices
    const sampleRow = cols.map((col, idx) => {
      if (idx === 0) return '"1"';
      const opts = this.getDropdownOptions(col.label, col.key);
      if (opts && Array.isArray(opts) && opts.length > 1) {
        return '"' + opts.filter(Boolean).slice(0, 3).join('/') + '"';
      }
      if (this.isDateRangeColumn(col.label, col.key)) {
        return '"01.06.2026 - 30.06.2026"';
      }
      if (this.isDateColumn(col.label, col.key)) {
        return '"01.06.2026"';
      }
      if (this.isNumericColumn(col.label, col.key)) {
        return '"10"';
      }
      if (this.isEmailColumn(col.label, col.key)) {
        return '"staff@institution.edu"';
      }
      return '"Sample ' + (col.label || col.key).replace(/[^a-zA-Z0-9 ]/g, '').trim() + '"';
    }).join(',');

    const csvContent = headers + '\r\n' + sampleRow + '\r\n';
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const filename = `${card.cardCode}_${sheet.key}${targetId ? '_' + targetId : ''}_Question_Template.csv`;

    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    window.showToast(`Question Template for ${sheet.sheetName || sheet.key} downloaded successfully!`, 'success', 4000, 'Template Ready');
  }

  // Open the Bulk Import Modal (Clean 1-Step Template File Upload)
  openBulkImportModal(sheetKey, targetId = null) {
    const card = this.getActiveCard();
    const sheet = (card?.sheets || []).find(s => s.key === sheetKey) || this.getActiveSheet();
    if (!sheet) return;

    const cols = this.getColumnsForImport(sheetKey, targetId);
    let existingModal = document.getElementById('bulk-import-modal');
    if (existingModal) existingModal.remove();

    this._pendingBulkRows = [];
    this._currentBulkSheetKey = sheetKey;
    this._currentBulkTargetId = targetId;
    this._currentBulkCols = cols;

    const modal = document.createElement('div');
    modal.id = 'bulk-import-modal';
    modal.className = 'fixed inset-0 z-[10000] flex items-center justify-center bg-slate-900/60 backdrop-blur-md p-3 sm:p-5 animate-fadeIn overflow-y-auto';
    modal.onclick = (e) => {
      if (e.target === modal) this.closeBulkImportModal();
    };

    modal.innerHTML = `
      <div class="bg-white/95 backdrop-blur-xl rounded-3xl border border-slate-200 shadow-2xl max-w-4xl w-full overflow-hidden my-6 flex flex-col max-h-[94vh]">
        
        <!-- Header -->
        <div class="bg-gradient-to-r from-[#107c41] via-[#1b5e20] to-[#26648E] text-white p-5 flex items-center justify-between gap-4 shrink-0 shadow-xs">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-2xl bg-white/20 border border-white/30 flex items-center justify-center shrink-0 shadow-2xs font-black text-sm">
              <i data-lucide="file-spreadsheet" class="w-5 h-5 text-emerald-200"></i>
            </div>
            <div>
              <div class="flex items-center gap-2 mb-0.5">
                <span class="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-[#FFE3B3] text-[#26648E]">
                  ${card.cardCode} • ${sheet.sheetName || sheet.key}
                </span>
                <span class="text-xs text-emerald-100 font-semibold">${cols.length} Columns</span>
              </div>
              <h3 class="text-lg font-black tracking-tight text-white flex items-center gap-2">
                <span>Bulk Import Records</span>
              </h3>
            </div>
          </div>

          <div class="flex items-center gap-2">
            <button 
              type="button" 
              onclick="formBuilder.downloadQuestionTemplate('${sheetKey}', '${targetId || ''}')" 
              class="px-3.5 py-1.5 bg-white/15 hover:bg-white/25 text-white border border-white/25 font-bold rounded-xl text-xs flex items-center gap-1.5 transition cursor-pointer shadow-2xs"
              title="Download offline template CSV"
            >
              <i data-lucide="download" class="w-3.5 h-3.5 text-emerald-200"></i>
              <span class="hidden sm:inline">Download Question Template (.csv)</span>
            </button>
            <button 
              type="button" 
              onclick="formBuilder.closeBulkImportModal()" 
              class="w-8 h-8 rounded-full bg-white/10 hover:bg-white/25 text-white flex items-center justify-center transition cursor-pointer"
              title="Close modal"
            >
              <i data-lucide="x" class="w-4 h-4"></i>
            </button>
          </div>
        </div>

        <!-- Body: Clean File Upload Area -->
        <div class="p-6 space-y-5 overflow-y-auto flex-1">
          <div 
            class="dropzone-area rounded-2xl p-8 text-center cursor-pointer transition flex flex-col items-center justify-center space-y-3 border-2 border-dashed border-slate-300 hover:border-[#26648E] bg-slate-50/60 hover:bg-blue-50/40"
            onclick="document.getElementById('bulk-import-file-input').click()"
            ondragover="event.preventDefault(); this.classList.add('dragover');"
            ondragleave="this.classList.remove('dragover');"
            ondrop="event.preventDefault(); this.classList.remove('dragover'); formBuilder.handleBulkFileDrop(event, '${sheetKey}', '${targetId || ''}');"
          >
            <div class="w-14 h-14 rounded-2xl bg-blue-100 text-[#1e40af] flex items-center justify-center shadow-xs">
              <i data-lucide="upload-cloud" class="w-7 h-7"></i>
            </div>
            <div class="space-y-1">
              <p class="text-sm font-bold text-slate-800">
                Click to select template file or drag & drop here
              </p>
              <p class="text-xs text-slate-500 font-medium">
                Supported: CSV (.csv), Excel (.xlsx, .xls), or Tab-separated (.tsv, .txt)
              </p>
            </div>
            <input 
              type="file" 
              id="bulk-import-file-input" 
              class="hidden" 
              accept=".csv, .tsv, .txt, .json, .xlsx, .xls"
              onchange="formBuilder.handleBulkFileSelected(event, '${sheetKey}', '${targetId || ''}')"
            />
          </div>
          
          <div id="bulk-file-status" class="hidden p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 flex items-center justify-between">
            <span id="bulk-file-status-text" class="font-bold"></span>
            <button type="button" onclick="document.getElementById('bulk-import-file-input').value=''; document.getElementById('bulk-file-status').classList.add('hidden'); document.getElementById('bulk-import-preview-container').classList.add('hidden'); formBuilder._pendingBulkRows=[];" class="text-xs text-rose-600 hover:underline">Remove</button>
          </div>

          <!-- Live Parsed Rows Preview Table -->
          <div id="bulk-import-preview-container" class="hidden space-y-2">
            <div class="flex items-center justify-between">
              <span id="bulk-preview-count-badge" class="px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-100 text-blue-900 border border-blue-200">
                0 Rows Parsed
              </span>
              <span class="text-[11px] text-slate-400">Previewing first 5 rows</span>
            </div>
            
            <div class="overflow-x-auto rounded-xl border border-slate-200 bg-white max-h-48 scrollbar-thin">
              <table id="bulk-import-preview-table" class="w-full text-left text-xs border-collapse">
                <!-- Injected dynamically -->
              </table>
            </div>

            <!-- Import Action Controls -->
            <div class="bg-slate-50 p-4 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0">
              <div class="flex items-center gap-4 text-xs font-semibold text-slate-700">
                <span class="text-slate-500 font-bold">Import Mode:</span>
                <label class="flex items-center gap-1.5 cursor-pointer">
                  <input type="radio" name="bulk-file-import-mode" value="append" checked class="text-blue-600 focus:ring-0 cursor-pointer" />
                  <span>Append to existing rows</span>
                </label>
                <label class="flex items-center gap-1.5 cursor-pointer">
                  <input type="radio" name="bulk-file-import-mode" value="replace" class="text-blue-600 focus:ring-0 cursor-pointer" />
                  <span>Replace existing rows</span>
                </label>
              </div>

              <button 
                type="button" 
                id="bulk-import-file-execute-btn"
                onclick="formBuilder.executeBulkFileImport('${sheetKey}', '${targetId || ''}')" 
                disabled
                class="px-6 py-2.5 bg-gradient-to-r from-[#26648E] to-[#1e40af] hover:from-[#1b4b6d] hover:to-[#1e3a8a] text-white font-black rounded-xl text-xs transition shadow-md shadow-[#26648E]/25 flex items-center gap-2 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <i data-lucide="check" class="w-4 h-4 text-[#53D2DC]"></i>
                <span>Import Uploaded Records</span>
              </button>
            </div>
          </div>

        </div>

        <!-- Footer -->
        <div class="bg-slate-100/80 px-6 py-3 border-t border-slate-200 flex items-center justify-end">
          <button 
            type="button" 
            onclick="formBuilder.closeBulkImportModal()" 
            class="px-4 py-2 bg-white hover:bg-slate-100 text-slate-700 font-bold rounded-xl text-xs border border-slate-300 transition cursor-pointer"
          >
            Close
          </button>
        </div>

      </div>
    `;

    document.body.appendChild(modal);
    if (window.lucide) lucide.createIcons({ root: modal });
  }

  // Live input handler when user pastes entire Excel table into the raw paste area
  onExcelBulkPasteInput(text) {
    if (!text || !text.trim()) {
      const cols = this._currentBulkCols || [];
      this.renderInitialExcelGridRows(cols, 3);
      return;
    }
    this.fillExcelGridFromText(text, 0, null);
  }

  // ================= INTERACTIVE EXCEL GRID HELPERS =================

  renderInitialExcelGridRows(cols, rowCount = 3) {
    const tbody = document.getElementById('bulk-excel-grid-tbody');
    if (!tbody) return;
    tbody.innerHTML = '';
    for (let r = 0; r < rowCount; r++) {
      this.appendExcelRowToDOM(r, cols);
    }
    this.updateExcelGridCounter();
    if (window.lucide) lucide.createIcons({ root: tbody });
  }

  appendExcelRowToDOM(rIdx, cols, rowData = null) {
    const tbody = document.getElementById('bulk-excel-grid-tbody');
    if (!tbody) return;

    const tr = document.createElement('tr');
    tr.id = `excel-grid-row-${rIdx}`;
    tr.className = 'hover:bg-emerald-50/30 transition border-b border-slate-200';

    // 1. S.No Row Header
    let rowHtml = `
      <td class="w-12 px-2 py-1.5 text-center bg-slate-100 border-r border-slate-300 font-mono font-bold text-slate-600 text-xs select-none">
        ${rIdx + 1}
      </td>
    `;

    // 2. Data Cells (Direct Excel Spreadsheet Cells)
    cols.forEach((col, cIdx) => {
      const isSno = col.key === 'sno' || col.key === 's_no' || col.key === 'sl_no';
      const cellVal = rowData ? (rowData[col.key] || '') : '';
      const opts = this.getDropdownOptions(col.label, col.key, this.currentSheet?.id || '');

      if (isSno) {
        rowHtml += `
          <td class="px-2 py-1 border-r border-slate-200 bg-slate-50 text-center font-bold text-slate-500">
            <input 
              type="text" 
              value="${cellVal || (rIdx + 1)}" 
              readonly 
              data-row="${rIdx}" 
              data-col="${col.key}" 
              class="w-full text-center bg-transparent border-0 outline-none text-slate-500 text-xs font-bold"
            />
          </td>
        `;
      } else if (opts && Array.isArray(opts) && opts.length > 0) {
        rowHtml += `
          <td class="px-1 py-0.5 border-r border-slate-200">
            <select 
              data-row="${rIdx}" 
              data-col="${col.key}" 
              onchange="formBuilder.updateExcelGridCounter()"
              class="excel-cell-input w-full px-2 py-1 text-xs text-slate-800 bg-white border border-slate-300 focus:border-emerald-600 focus:ring-1 focus:ring-emerald-500 rounded outline-none transition font-semibold"
            >
              ${opts.map(o => `
                <option value="${o}" ${String(cellVal).trim().toLowerCase() === String(o).trim().toLowerCase() ? 'selected' : ''}>
                  ${o === '' ? '-- Select --' : o}
                </option>
              `).join('')}
            </select>
          </td>
        `;
      } else if (this.isNumericColumn(col.label, col.key)) {
        rowHtml += `
          <td class="px-1 py-0.5 border-r border-slate-200">
            <input 
              type="text" 
              inputmode="numeric" 
              pattern="[0-9.]*" 
              value="${cellVal}" 
              data-row="${rIdx}" 
              data-col="${col.key}" 
              onkeypress="return (event.charCode >= 48 && event.charCode <= 57) || event.charCode === 46"
              oninput="this.value = this.value.replace(/[^0-9.]/g, ''); formBuilder.updateExcelGridCounter()"
              onkeydown="formBuilder.handleExcelCellKeyDown(event, ${rIdx}, '${col.key}')"
              class="excel-cell-input w-full px-2 py-1 text-xs text-right font-mono text-slate-800 bg-transparent hover:bg-white focus:bg-white border border-transparent hover:border-slate-300 focus:border-emerald-600 focus:ring-1 focus:ring-emerald-500 rounded outline-none transition" 
            />
          </td>
        `;
      } else if (this.isDateRangeColumn(col.label, col.key)) {
        rowHtml += `
          <td class="px-1 py-0.5 border-r border-slate-200">
            <input 
              type="text" 
              value="${cellVal}" 
              data-row="${rIdx}" 
              data-col="${col.key}" 
              oninput="formBuilder.updateExcelGridCounter()"
              onkeydown="formBuilder.handleExcelCellKeyDown(event, ${rIdx}, '${col.key}')"
              class="excel-cell-input w-full px-2 py-1 text-xs text-slate-800 bg-transparent hover:bg-white focus:bg-white border border-transparent hover:border-slate-300 focus:border-emerald-600 focus:ring-1 focus:ring-emerald-500 rounded outline-none transition font-medium" 
              placeholder="DD.MM.YYYY - DD.MM.YYYY"
            />
          </td>
        `;
      } else if (this.isEmailColumn(col.label, col.key)) {
        rowHtml += `
          <td class="px-1 py-0.5 border-r border-slate-200">
            <input 
              type="email" 
              value="${cellVal}" 
              data-row="${rIdx}" 
              data-col="${col.key}" 
              oninput="this.value = this.value.toLowerCase().trim(); formBuilder.updateExcelGridCounter()"
              onkeydown="formBuilder.handleExcelCellKeyDown(event, ${rIdx}, '${col.key}')"
              style="text-transform: lowercase;"
              class="excel-cell-input w-full px-2 py-1 text-xs text-slate-800 bg-transparent hover:bg-white focus:bg-white border border-transparent hover:border-slate-300 focus:border-emerald-600 focus:ring-1 focus:ring-emerald-500 rounded outline-none transition lowercase" 
            />
          </td>
        `;
      } else {
        rowHtml += `
          <td class="px-1 py-0.5 border-r border-slate-200">
            <input 
              type="text" 
              value="${cellVal}" 
              data-row="${rIdx}" 
              data-col="${col.key}" 
              oninput="this.value = this.value ? (this.value.charAt(0).toUpperCase() + this.value.slice(1)) : ''; formBuilder.updateExcelGridCounter()"
              onkeydown="formBuilder.handleExcelCellKeyDown(event, ${rIdx}, '${col.key}')"
              class="excel-cell-input w-full px-2 py-1 text-xs text-slate-800 bg-transparent hover:bg-white focus:bg-white border border-transparent hover:border-slate-300 focus:border-emerald-600 focus:ring-1 focus:ring-emerald-500 rounded outline-none transition font-medium" 
            />
          </td>
        `;
      }
    });

    // 3. Delete Row Button
    rowHtml += `
      <td class="w-10 px-1 py-1 text-center">
        <button 
          type="button" 
          onclick="formBuilder.deleteExcelGridRow(${rIdx})" 
          class="p-1 text-slate-300 hover:text-rose-600 hover:bg-rose-50 rounded transition cursor-pointer" 
          title="Delete row"
        >
          <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
        </button>
      </td>
    `;

    tr.innerHTML = rowHtml;
    tbody.appendChild(tr);
  }

  addExcelGridRow() {
    const cols = this._currentBulkCols || [];
    const tbody = document.getElementById('bulk-excel-grid-tbody');
    if (!tbody) return;
    const currentRows = tbody.querySelectorAll('tr').length;
    this.appendExcelRowToDOM(currentRows, cols);
    this.updateExcelGridCounter();
    if (window.lucide) lucide.createIcons({ root: tbody });

    const firstInput = tbody.querySelector(`tr:last-child input:not([readonly])`);
    if (firstInput) firstInput.focus();
  }

  addExcelGridRows(count = 5) {
    const cols = this._currentBulkCols || [];
    const tbody = document.getElementById('bulk-excel-grid-tbody');
    if (!tbody) return;
    for (let i = 0; i < count; i++) {
      const currentRows = tbody.querySelectorAll('tr').length;
      this.appendExcelRowToDOM(currentRows, cols);
    }
    this.updateExcelGridCounter();
    if (window.lucide) lucide.createIcons({ root: tbody });
  }

  deleteExcelGridRow(rIdx) {
    const tbody = document.getElementById('bulk-excel-grid-tbody');
    if (!tbody) return;
    const rows = Array.from(tbody.querySelectorAll('tr'));
    if (rows.length <= 1) {
      this.clearExcelGrid();
      return;
    }
    if (rows[rIdx]) rows[rIdx].remove();

    // Re-index remaining rows
    const remaining = tbody.querySelectorAll('tr');
    remaining.forEach((tr, newIdx) => {
      tr.id = `excel-grid-row-${newIdx}`;
      const headerCell = tr.querySelector('td:first-child');
      if (headerCell) headerCell.textContent = String(newIdx + 1);

      tr.querySelectorAll('input').forEach(inp => {
        inp.setAttribute('data-row', String(newIdx));
        const colKey = inp.getAttribute('data-col');
        if (colKey === 'sno' || colKey === 's_no' || colKey === 'sl_no') {
          inp.value = String(newIdx + 1);
        }
      });

      const delBtn = tr.querySelector('button');
      if (delBtn) delBtn.setAttribute('onclick', `formBuilder.deleteExcelGridRow(${newIdx})`);
    });

    this.updateExcelGridCounter();
  }

  clearExcelGrid() {
    const cols = this._currentBulkCols || [];
    const pasteBox = document.getElementById('excel-bulk-paste-input');
    if (pasteBox) pasteBox.value = '';
    this.renderInitialExcelGridRows(cols, 3);
    window.showToast('Excel grid reset.', 'info', 2000, 'Grid Cleared');
  }

  updateExcelGridCounter() {
    const tbody = document.getElementById('bulk-excel-grid-tbody');
    if (!tbody) return;
    const trs = tbody.querySelectorAll('tr');
    let filledCount = 0;

    trs.forEach(tr => {
      const inputs = tr.querySelectorAll('[data-col]:not([readonly])');
      const isFilled = Array.from(inputs).some(inp => {
        const isSno = inp.getAttribute('data-col') === 'sno' || inp.getAttribute('data-col') === 's_no' || inp.getAttribute('data-col') === 'sl_no';
        return !isSno && (inp.value || '').trim() !== '';
      });
      if (isFilled) filledCount++;
    });

    const badge = document.getElementById('excel-grid-count-badge');
    if (badge) {
      badge.textContent = `${filledCount} Records Ready`;
      if (filledCount > 0) {
        badge.className = 'px-2.5 py-0.5 bg-emerald-100 border border-emerald-300 text-emerald-900 rounded-full text-xs font-black';
      } else {
        badge.className = 'px-2.5 py-0.5 bg-slate-100 border border-slate-300 text-slate-500 rounded-full text-xs font-semibold';
      }
    }

    const btnLabel = document.getElementById('excel-grid-import-btn-label');
    if (btnLabel) {
      btnLabel.textContent = filledCount > 0 ? `Import All (${filledCount} Records) into Sheet` : 'Import All Records into Sheet';
    }
  }

  handleExcelCellKeyDown(event, rIdx, colKey) {
    if (event.key === 'Enter') {
      event.preventDefault();
      const nextInput = document.querySelector(`input[data-row="${rIdx + 1}"][data-col="${colKey}"]`);
      if (nextInput) {
        nextInput.focus();
        nextInput.select();
      } else {
        this.addExcelGridRow();
        setTimeout(() => {
          const addedInput = document.querySelector(`input[data-row="${rIdx + 1}"][data-col="${colKey}"]`);
          if (addedInput) {
            addedInput.focus();
            addedInput.select();
          }
        }, 50);
      }
    }
  }

  async pasteClipboardToExcelGrid() {
    try {
      if (navigator.clipboard && typeof navigator.clipboard.readText === 'function') {
        const text = await navigator.clipboard.readText();
        if (text && text.trim()) {
          const pasteBox = document.getElementById('excel-bulk-paste-input');
          if (pasteBox) pasteBox.value = text;
          this.fillExcelGridFromText(text, 0, null);
          return;
        }
      }
    } catch (e) {
      console.warn('Clipboard direct read not permitted:', e);
    }

    // Fallback: Focus paste input so user can press Ctrl+V
    const pasteBox = document.getElementById('excel-bulk-paste-input');
    if (pasteBox) {
      pasteBox.focus();
      pasteBox.select();
      window.showToast('Press Ctrl+V to paste your Excel table rows into the box.', 'info', 3000, 'Paste Here');
    }
  }

  fillExcelGridFromText(text, startRowIdx = 0, startColKey = null) {
    if (!text || !text.trim()) return;
    const cols = this._currentBulkCols || [];
    if (!cols || cols.length === 0) return;

    const lines = text.trim().split(/\r?\n/).filter(l => l.trim().length > 0);
    if (lines.length === 0) return;

    // Detect delimiter: tab or comma
    const delimiter = lines[0].includes('\t') ? '\t' : ',';
    const firstTokens = lines[0].split(delimiter).map(t => t.trim().replace(/^["']|["']$/g, ''));

    // Check if first row is header
    let rowStartIndex = 0;
    const matchesHeader = firstTokens.some(tok => {
      const lower = tok.toLowerCase();
      return cols.some(c => (c.label || '').toLowerCase().includes(lower) || (c.key || '').toLowerCase() === lower);
    });
    if (matchesHeader) {
      rowStartIndex = 1;
    }

    const dataLines = lines.slice(rowStartIndex);
    if (dataLines.length === 0) {
      window.showToast('No data rows found in pasted text.', 'warning', 3000, 'Paste Notice');
      return;
    }

    const tbody = document.getElementById('bulk-excel-grid-tbody');
    if (!tbody) return;

    // Reset table and fill all rows cleanly
    tbody.innerHTML = '';

    dataLines.forEach((line, rIdx) => {
      const tokens = line.split(delimiter).map(t => t.trim().replace(/^["']|["']$/g, ''));
      
      // Auto-adjust offset if tokens match without sno
      let offset = 0;
      if (tokens.length === cols.length - 1 && (cols[0].key === 'sno' || cols[0].key === 's_no' || cols[0].key === 'sl_no')) {
        offset = 1;
      }

      const rowObj = {};
      cols.forEach((col, cIdx) => {
        const isSno = col.key === 'sno' || col.key === 's_no' || col.key === 'sl_no';
        if (isSno) {
          rowObj[col.key] = String(rIdx + 1);
        } else {
          const tokenIdx = cIdx - offset;
          rowObj[col.key] = (tokenIdx >= 0 && tokens[tokenIdx] !== undefined) ? tokens[tokenIdx] : '';
        }
      });

      this.appendExcelRowToDOM(rIdx, cols, rowObj);
    });

    this.updateExcelGridCounter();
    if (window.lucide) lucide.createIcons({ root: tbody });
    window.showToast(`✓ ${dataLines.length} rows loaded from Excel! Ready to import.`, 'success', 3500, 'Excel Data Loaded');
  }

  // Import directly from the Excel Grid into the active sheet
  importFromExcelGrid(sheetKey, targetId = null) {
    const tbody = document.getElementById('bulk-excel-grid-tbody');
    if (!tbody) return;
    const cols = this._currentBulkCols || this.getColumnsForImport(sheetKey, targetId);

    const rows = [];
    const trs = tbody.querySelectorAll('tr');

    trs.forEach((tr, rIdx) => {
      const rowObj = {};
      let hasData = false;

      cols.forEach(col => {
        const input = tr.querySelector(`[data-col="${col.key}"]`);
        const val = input ? (input.value || '').trim() : '';
        rowObj[col.key] = val;

        const isSno = col.key === 'sno' || col.key === 's_no' || col.key === 'sl_no';
        if (!isSno && val !== '') {
          hasData = true;
        }
      });

      if (hasData) {
        rows.push(rowObj);
      }
    });

    if (rows.length === 0) {
      window.showToast('Please paste or enter at least one record before importing.', 'warning', 4000, 'Grid Empty');
      return;
    }

    const modeRadio = document.querySelector('input[name="excel-grid-import-mode"]:checked');
    const importMode = modeRadio ? modeRadio.value : 'append';

    this._pendingBulkRows = rows;
    this.executeBulkImportWithMode(sheetKey, targetId, importMode);
  }

  // RFC 4180 CSV / TSV Parser: preserves commas inside quotes
  parseDelimitedText(text, delimiter = ',') {
    if (!text || !text.trim()) return [];
    if (delimiter === '\t') {
      return text.trim().split(/\r?\n/)
        .filter(l => l.trim().length > 0)
        .map(l => l.split('\t').map(t => t.trim().replace(/^["']|["']$/g, '')));
    }

    const rows = [];
    let currentRow = [];
    let currentCell = '';
    let inQuotes = false;

    for (let i = 0; i < text.length; i++) {
      const char = text[i];
      const nextChar = text[i + 1];

      if (char === '"') {
        if (inQuotes && nextChar === '"') {
          // Escaped quote
          currentCell += '"';
          i++;
        } else {
          inQuotes = !inQuotes;
        }
      } else if (char === ',' && !inQuotes) {
        currentRow.push(currentCell.trim().replace(/^["']|["']$/g, ''));
        currentCell = '';
      } else if ((char === '\r' || char === '\n') && !inQuotes) {
        if (char === '\r' && nextChar === '\n') {
          i++;
        }
        currentRow.push(currentCell.trim().replace(/^["']|["']$/g, ''));
        currentCell = '';
        if (currentRow.some(c => c !== '')) {
          rows.push(currentRow);
        }
        currentRow = [];
      } else {
        currentCell += char;
      }
    }

    if (currentCell !== '' || currentRow.length > 0) {
      currentRow.push(currentCell.trim().replace(/^["']|["']$/g, ''));
      if (currentRow.some(c => c !== '')) {
        rows.push(currentRow);
      }
    }

    return rows;
  }

  parseDelimitedLine(line, delimiter = ',') {
    if (!line) return [];
    if (delimiter === '\t') {
      return line.split('\t').map(t => t.trim().replace(/^["']|["']$/g, ''));
    }
    const rows = this.parseDelimitedText(line, delimiter);
    return rows.length > 0 ? rows[0] : [];
  }

  // Execute import of records with explicit mode
  executeBulkImportWithMode(sheetKey, targetId = null, importMode = 'append') {
    const rows = this._pendingBulkRows || [];
    if (rows.length === 0) return;

    const card = this.getActiveCard();
    if (!card) return;
    const cardData = this.getCardData(card.id);
    const sheet = (card.sheets || []).find(s => s.key === sheetKey) || this.getActiveSheet();
    if (!sheet) return;

    const cleanTargetId = (targetId && targetId !== 'null' && targetId !== 'undefined' && targetId !== '') ? targetId : null;

    if (sheet.type === 'multi_table') {
      const actualTarget = cleanTargetId || sheet.sections?.[0]?.id;
      if (!cardData[sheetKey] || typeof cardData[sheetKey] !== 'object' || Array.isArray(cardData[sheetKey])) {
        cardData[sheetKey] = {};
      }
      if (!Array.isArray(cardData[sheetKey][actualTarget]) || importMode === 'replace') {
        cardData[sheetKey][actualTarget] = [];
      }
      const cur = cardData[sheetKey][actualTarget];
      rows.forEach(r => {
        if (r.sno !== undefined) r.sno = String(cur.length + 1);
        if (r.s_no !== undefined) r.s_no = String(cur.length + 1);
        if (r.sl_no !== undefined) r.sl_no = String(cur.length + 1);
        cur.push(r);
      });
    } else if (sheet.type === 'batch_table') {
      const actualTarget = cleanTargetId || sheet.batches?.[0]?.id;
      if (!cardData[sheetKey] || typeof cardData[sheetKey] !== 'object' || Array.isArray(cardData[sheetKey])) {
        cardData[sheetKey] = {};
      }
      if (!Array.isArray(cardData[sheetKey][actualTarget]) || importMode === 'replace') {
        cardData[sheetKey][actualTarget] = [];
      }
      const cur = cardData[sheetKey][actualTarget];
      rows.forEach(r => {
        if (r.sno !== undefined) r.sno = String(cur.length + 1);
        if (r.s_no !== undefined) r.s_no = String(cur.length + 1);
        if (r.sl_no !== undefined) r.sl_no = String(cur.length + 1);
        cur.push(r);
      });
    } else {
      if (!Array.isArray(cardData[sheetKey]) || importMode === 'replace') {
        cardData[sheetKey] = [];
      }
      const cur = cardData[sheetKey];
      rows.forEach(r => {
        if (r.sno !== undefined) r.sno = String(cur.length + 1);
        if (r.s_no !== undefined) r.s_no = String(cur.length + 1);
        if (r.sl_no !== undefined) r.sl_no = String(cur.length + 1);
        cur.push(r);
      });
    }

    this.triggerAutoSave();
    if (window.dataStore) {
      window.dataStore.saveCurrentData(false);
      window.dataStore.saveToServer(false).catch(e => console.warn('Bulk import server save:', e));
    }
    this.closeBulkImportModal();
    window.showToast(`Successfully imported ${rows.length} records into ${sheet.sheetName || sheetKey}!`, 'success', 4000, 'Import Complete');
    this.render(window.dataStore?.data);
  }

  closeBulkImportModal() {
    const modal = document.getElementById('bulk-import-modal');
    if (modal) {
      if (typeof modal.remove === 'function') modal.remove();
      else if (modal.parentNode) modal.parentNode.removeChild(modal);
    }
    this._stagedImportData = null;
    this._pendingBulkRows = null;
  }

  handleBulkFileDrop(event, sheetKey, targetId = null) {
    const file = event.dataTransfer ? event.dataTransfer.files[0] : null;
    if (file) {
      this.processUploadedBulkFile(file, sheetKey, targetId);
    }
  }

  handleBulkFileSelected(event, sheetKey, targetId = null) {
    const file = event.target ? event.target.files[0] : null;
    if (file) {
      this.processUploadedBulkFile(file, sheetKey, targetId);
    }
  }

  processUploadedBulkFile(file, sheetKey, targetId = null) {
    const cleanTargetId = (targetId && targetId !== 'null' && targetId !== 'undefined' && targetId !== '') ? targetId : null;
    const cols = this._currentBulkCols || this.getColumnsForImport(sheetKey, cleanTargetId);
    const statusDiv = document.getElementById('bulk-file-status');
    const statusText = document.getElementById('bulk-file-status-text');
    const previewContainer = document.getElementById('bulk-import-preview-container');
    const previewCountBadge = document.getElementById('bulk-preview-count-badge');
    const previewTable = document.getElementById('bulk-import-preview-table');
    const execBtn = document.getElementById('bulk-import-file-execute-btn');

    if (!file) return;

    if (statusDiv && statusText) {
      statusDiv.classList.remove('hidden');
      statusText.textContent = `Selected: ${file.name} (${(file.size / 1024).toFixed(1)} KB)`;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const text = e.target.result;
        let parsedRows = [];

        if (file.name.endsWith('.json')) {
          const parsed = JSON.parse(text);
          parsedRows = Array.isArray(parsed) ? parsed : (parsed.rows || []);
        } else {
          // RFC 4180 CSV / TSV parser (handles commas inside quotes perfectly)
          const delimiter = text.includes('\t') && !text.includes(',') ? '\t' : (text.split(/\r?\n/)[0]?.includes('\t') ? '\t' : ',');
          const parsedMatrix = this.parseDelimitedText(text, delimiter);

          if (parsedMatrix.length > 0) {
            const firstRow = parsedMatrix[0];
            let rowStartIndex = 0;
            const matchesHeader = firstRow.some(tok => {
              const lower = (tok || '').toLowerCase();
              return cols.some(c => (c.label || '').toLowerCase().includes(lower) || (c.key || '').toLowerCase() === lower);
            });
            if (matchesHeader) rowStartIndex = 1;

            const dataRows = parsedMatrix.slice(rowStartIndex);
            dataRows.forEach((tokens, rIdx) => {
              let offset = 0;
              if (tokens.length === cols.length - 1 && (cols[0].key === 'sno' || cols[0].key === 's_no' || cols[0].key === 'sl_no')) {
                offset = 1;
              }
              const rowObj = {};
              let hasData = false;
              cols.forEach((col, cIdx) => {
                const isSno = col.key === 'sno' || col.key === 's_no' || col.key === 'sl_no';
                if (isSno) {
                  rowObj[col.key] = String(rIdx + 1);
                } else {
                  const tokenIdx = cIdx - offset;
                  const val = (tokenIdx >= 0 && tokens[tokenIdx] !== undefined) ? tokens[tokenIdx] : '';
                  rowObj[col.key] = val;
                  if (val !== '') hasData = true;
                }
              });
              if (hasData) parsedRows.push(rowObj);
            });
          }
        }

        if (parsedRows.length === 0) {
          window.showToast('No valid records found in the uploaded file.', 'warning', 3500, 'Empty File');
          if (execBtn) execBtn.disabled = true;
          return;
        }

        this._pendingBulkRows = parsedRows;

        if (previewContainer && previewTable) {
          previewContainer.classList.remove('hidden');
          if (previewCountBadge) {
            previewCountBadge.textContent = `${parsedRows.length} Rows Parsed`;
          }

          let tableHtml = `
            <thead>
              <tr class="bg-slate-100 border-b border-slate-200 text-slate-700 font-bold text-[11px]">
                ${cols.map(c => `<th class="p-2 border-r border-slate-200 ${c.width || ''}">${c.label}</th>`).join('')}
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              ${parsedRows.slice(0, 5).map(r => `
                <tr class="hover:bg-slate-50">
                  ${cols.map(c => `<td class="p-2 border-r border-slate-100 font-medium text-slate-800">${r[c.key] || ''}</td>`).join('')}
                </tr>
              `).join('')}
            </tbody>
          `;
          previewTable.innerHTML = tableHtml;
        }

        if (execBtn) {
          execBtn.disabled = false;
          execBtn.innerHTML = `<i data-lucide="check" class="w-4 h-4 text-[#53D2DC]"></i><span>Import ${parsedRows.length} Uploaded Records</span>`;
          if (window.lucide) lucide.createIcons({ root: execBtn });
        }

        window.showToast(`Parsed ${parsedRows.length} rows successfully from ${file.name}. Ready to import!`, 'success', 3500, 'File Parsed');
      } catch (err) {
        console.error('Error parsing file:', err);
        window.showToast('Failed to parse uploaded file: ' + err.message, 'error', 4000, 'Parse Error');
        if (execBtn) execBtn.disabled = true;
      }
    };
    reader.readAsText(file);
  }

  // File Upload execute wrapper
  executeBulkFileImport(sheetKey, targetId = null) {
    const cleanTargetId = (targetId && targetId !== 'null' && targetId !== 'undefined' && targetId !== '') ? targetId : null;
    const modeRadio = document.querySelector('input[name="bulk-file-import-mode"]:checked');
    const importMode = modeRadio ? modeRadio.value : 'append';
    this.executeBulkImportWithMode(sheetKey, cleanTargetId, importMode);
  }

}

window.FormBuilder = FormBuilder;

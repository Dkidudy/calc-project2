"use strict";

const title = document.getElementsByTagName("h1")[0];
const buttonPlus = document.querySelector(".screen-btn");

const cmsOpen = document.getElementById("cms-open");
const cmsVariants = document.querySelector(".hidden-cms-variants");
const cmsSelect = document.getElementById("cms-select");
const cmsOtherInput = document.getElementById("cms-other-input");
const cmsOtherWrapper = cmsVariants
  ? cmsVariants.querySelector(".main-controls__input")
  : null;

const otherItemsPercent = document.querySelectorAll(".other-items.percent");
const otherItemsNumber = document.querySelectorAll(".other-items.number");

const inputRange = document.querySelector(".rollback input");
const inputRangeValue = document.querySelector(".rollback .range-value");

const startBtn = document.getElementsByClassName("handler_btn")[0];
const resetBtn = document.getElementsByClassName("handler_btn")[1];

const total = document.getElementsByClassName("total-input")[0];
const totalCount = document.getElementsByClassName("total-input")[1];
const totalCountOther = document.getElementsByClassName("total-input")[2];
const fullTotalCount = document.getElementsByClassName("total-input")[3];
const totalCountRollback = document.getElementsByClassName("total-input")[4];

let screens = document.querySelectorAll(".screen");

const isScreenFilled = (screen) => {
  const select = screen.querySelector("select");
  const input = screen.querySelector("input");
  const selectValue = (select?.value ?? "").trim();
  const inputValue = (input?.value ?? "").trim();
  const priceChoose = Number(selectValue) > 0;
  const countChoose = Number(inputValue) > 0;
  return priceChoose && countChoose;
};
const updateStartButtonState = () => {
  screens = document.querySelectorAll(".screen");
  const allFilled = Array.from(screens).every(isScreenFilled);
  startBtn.disabled = !allFilled;
};
const bindScreenEvents = (screen) => {
  const select = screen.querySelector("select");
  const input = screen.querySelector("input");
  if (select) select.addEventListener("change", updateStartButtonState);
  if (input) input.addEventListener("input", updateStartButtonState);
};
const getLeftControls = () => {
  const nodes = document.querySelectorAll('select, input[type="text"]');
  return Array.from(nodes).filter((el) => {
    const isTotal = el.classList.contains("total-input");
    return !isTotal;
  });
};

const setLeftControlsDisabled = (disabled) => {
  getLeftControls().forEach((el) => {
    el.disabled = disabled;
  });
  if (buttonPlus) buttonPlus.disabled = disabled;
};

const setCmsVariantsVisible = (visible) => {
  if (!cmsVariants) return;
  cmsVariants.style.display = visible ? "flex" : "none"; // чисто flex
};
const setCmsOtherVisible = (visible) => {
  if (!cmsOtherWrapper) return;
  cmsOtherWrapper.style.display = visible ? "flex" : "none";
};
const syncCmsUI = () => {
  const isOn = !!cmsOpen?.checked;
  setCmsVariantsVisible(isOn);
  if (!isOn) {
    if (cmsSelect) cmsSelect.value = "";
    if (cmsOtherInput) cmsOtherInput.value = "";
    setCmsOtherVisible(false);
    return;
  }
  const isOther = cmsSelect?.value === "other";
  setCmsOtherVisible(isOther);
};
const getCmsPercent = () => {
  if (!cmsOpen?.checked) return 0;
  const v = (cmsSelect?.value ?? "").trim();
  if (v === "other") {
    const other = Number((cmsOtherInput?.value ?? "").trim());
    return Number.isFinite(other) && other > 0 ? other : 0;
  }
  const numeric = Number(v);
  return Number.isFinite(numeric) && numeric > 0 ? numeric : 0;
};

const appData = {
  cmsPercent: 0,
  cmsAddedPrice: 0,
  title: "",
  screens: [],
  count: 0,
  screenPrice: 0,
  adaptive: true,
  rollback: 0,
  servicePricesPercent: 0,
  servicePricesNumber: 0,
  fullPrice: 0,
  servicePercentPrice: 0,
  servicesPercent: {},
  servicesNumber: {},
  isCalculated: false,
  recalcRollbackOnly: function () {
    this.servicePercentPrice =
      this.fullPrice - this.screenPrice * (this.rollback / 100);
    totalCountRollback.value = this.servicePercentPrice;
  },

  init: function () {
    const disabled = getLeftControls();
    disabled.forEach((elem, index) => {
      elem.disabled = false;
    });
    this.addTitle();
    resetBtn.style.display = "none";
    resetBtn.id = "reset";
    updateStartButtonState();
    screens = document.querySelectorAll(".screen");
    screens.forEach(bindScreenEvents);
    if (cmsOpen) cmsOpen.addEventListener("change", syncCmsUI);
    if (cmsSelect) cmsSelect.addEventListener("change", syncCmsUI);
    if (cmsOtherInput) cmsOtherInput.addEventListener("input", () => {});
    syncCmsUI();
    if (inputRange && inputRangeValue) {
      if (cmsOtherInput) cmsOtherInput.addEventListener("input", syncCmsUI);
      const onRollbackInput = () => {
        inputRangeValue.textContent = inputRange.value + "%";
        this.rollback = Number(inputRange.value);
        if (this.isCalculated) {
          this.recalcRollbackOnly();
        }
      };
      onRollbackInput();
      inputRange.addEventListener("input", onRollbackInput);
    }
    startBtn.addEventListener("click", this.start.bind(this));
    resetBtn.addEventListener("click", this.reset.bind(this));
    buttonPlus.addEventListener("click", this.addScreenBlock.bind(this));
  },

  addTitle: function () {
    document.title = title.textContent;
  },

  start: function () {
    this.addScreens();
    this.addServices();
    this.addPrices();
    this.isCalculated = true;
    this.showResult();
    this.lockUIAfterCalc();
  },

  lockUIAfterCalc: function () {
    setLeftControlsDisabled(true);
    startBtn.style.display = "none";
    resetBtn.style.display = "inline-block";
    startBtn.disabled = true;
  },
  unlockUIAfterReset: function () {
    setLeftControlsDisabled(false);
    resetBtn.style.display = "none";
    startBtn.style.display = "inline-block";
    updateStartButtonState();
  },

  clearCalcState: function () {
    this.screens = [];
    this.count = 0;
    this.screenPrice = 0;
    this.servicePricesPercent = 0;
    this.servicePricesNumber = 0;
    this.fullPrice = 0;
    this.servicePercentPrice = 0;
    this.servicesPercent = {};
    this.servicesNumber = {};
    this.cmsPercent = 0;
    this.cmsAddedPrice = 0;
  },

  showResult: function () {
    total.value = this.screenPrice;
    totalCount.value = this.count;
    totalCountOther.value =
      this.servicePricesNumber + this.servicePricesPercent + this.cmsAddedPrice;
    fullTotalCount.value = this.fullPrice;
    totalCountRollback.value = this.servicePercentPrice;
  },

  addScreens: function () {
    screens = document.querySelectorAll(".screen");
    screens.forEach((screen, index) => {
      const select = screen.querySelector("select");
      const input = screen.querySelector("input");
      const selectName = select.options[select.selectedIndex].textContent;
      this.screens.push({
        id: index,
        name: selectName,
        count: Number(input.value),
        price: Number(select.value) * Number(input.value),
      });
    });
  },

  addServices: function () {
    otherItemsPercent.forEach((item) => {
      const check = item.querySelector('input[type="checkbox"]');
      const label = item.querySelector("label");
      const input = item.querySelector('input[type="text"]');
      if (!check || !label || !input) return;
      if (check.checked) {
        this.servicesPercent[label.textContent.trim()] =
          Number(input.value) || 0;
      }
    });
    otherItemsNumber.forEach((item) => {
      const check = item.querySelector('input[type="checkbox"]');
      const label = item.querySelector("label");
      const input = item.querySelector('input[type="text"]');

      if (!check || !label || !input) return;

      if (check.checked) {
        this.servicesNumber[label.textContent.trim()] =
          Number(input.value) || 0;
      }
    });
  },

  addScreenBlock: function () {
    screens = document.querySelectorAll(".screen");
    const cloneScreen = screens[0].cloneNode(true);
    const select = cloneScreen.querySelector("select");
    const input = cloneScreen.querySelector("input");
    if (select) select.selectedIndex = 0;
    if (input) input.value = "";
    bindScreenEvents(cloneScreen);
    screens[screens.length - 1].after(cloneScreen);
    updateStartButtonState();
  },

  addPrices: function () {
    this.count = 0;
    this.screenPrice = 0;
    this.servicePricesNumber = 0;
    this.servicePricesPercent = 0;
    for (const screen of this.screens) {
      this.screenPrice += Number(screen.price);
      this.count += Number(screen.count);
    }
    for (const key in this.servicesNumber) {
      this.servicePricesNumber += Number(this.servicesNumber[key]) || 0;
    }
    for (const key in this.servicesPercent) {
      this.servicePricesPercent +=
        this.screenPrice * ((Number(this.servicesPercent[key]) || 0) / 100);
    }
    this.fullPrice =
      this.screenPrice + this.servicePricesNumber + this.servicePricesPercent;
    this.cmsPercent = getCmsPercent();
    const baseFullPrice =
      this.screenPrice + this.servicePricesNumber + this.servicePricesPercent;
    this.cmsPercent = getCmsPercent();
    this.cmsAddedPrice = baseFullPrice * (this.cmsPercent / 100);
    this.fullPrice = baseFullPrice + this.cmsAddedPrice;
    this.servicePercentPrice =
      this.fullPrice - this.screenPrice * (this.rollback / 100);
  },

  reset: function () {
    if (cmsOpen) cmsOpen.checked = false;
    if (cmsSelect) cmsSelect.value = "";
    if (cmsOtherInput) cmsOtherInput.value = "";
    setCmsOtherVisible(false);
    setCmsVariantsVisible(false);
    this.isCalculated = false;
    this.clearCalcState();
    screens = document.querySelectorAll(".screen");
    screens.forEach((screen, index) => {
      if (index !== 0) screen.remove();
    });
    screens = document.querySelectorAll(".screen");
    const first = screens[0];
    if (first) {
      const select = first.querySelector("select");
      const input = first.querySelector("input");
      if (select) select.selectedIndex = 0;
      if (input) input.value = "";
    }
    [...otherItemsPercent, ...otherItemsNumber].forEach((item) => {
      const check = item.querySelector('input[type="checkbox"]');
      const input = item.querySelector('input[type="text"]');
      if (check) check.checked = false;
      if (input) input.value = "";
    });
    total.value = "";
    totalCountOther.value = "";
    fullTotalCount.value = "";
    totalCountRollback.value = "";
    if (totalCount) totalCount.value = "";
    if (inputRange && inputRangeValue) {
      inputRange.value = "0";
      inputRangeValue.textContent = "0%";
      this.rollback = 0;
    }
    this.unlockUIAfterReset();

    screens = document.querySelectorAll(".screen");
    screens.forEach(bindScreenEvents);
  },
};

appData.init();

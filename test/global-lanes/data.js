/* Data is deliberately separated from UI. Numbers are snapshots, not a live customs calculator. */
window.GLOBAL_LANES_DATA = {
  updated: "December 23, 2026", period: "October 2026", htsEdition: "2026 HTS Revision 24 · Dec 7, 2026",
  sources: {
    census: "https://www.census.gov/foreign-trade/statistics/highlights/topcm.html",
    hts: "https://hts.usitc.gov/", chapter99: "https://hts.usitc.gov/search?query=9903",
    revision: "https://www.usitc.gov/2026_hts_revision_24",
    remedies: "https://www.cbp.gov/trade/programs-administration/trade-remedies",
    section301: "https://www.ustr.gov/issue-areas/enforcement/section-301-investigations/search"
  },
  us: {id:"USA",name:"United States",short:"US",ll:[-98.5,38.5]},
  partners: [
    {id:"MEX",name:"Mexico",short:"MX",ll:[-102,23.5],imports:67,exports:36.7},
    {id:"CAN",name:"Canada",short:"CA",ll:[-105,55],imports:35,exports:30.1},
    {id:"CHN",name:"China",short:"CN",ll:[104,34],imports:32.8,exports:12.2},
    {id:"TWN",name:"Taiwan",short:"TW",ll:[121,23.8],imports:33.1,exports:6.2},
    {id:"VNM",name:"Vietnam",short:"VN",ll:[108,15],imports:36.7,exports:2.1},
    {id:"KOR",name:"South Korea",short:"KR",ll:[128,36],imports:21.2,exports:6.8},
    {id:"JPN",name:"Japan",short:"JP",ll:[138,36.3],imports:13.3,exports:10},
    {id:"DEU",name:"Germany",short:"DE",ll:[10,51],imports:13.8,exports:7.8},
    {id:"THA",name:"Thailand",short:"TH",ll:[101,15],imports:14.5,exports:3.2},
    {id:"GBR",name:"United Kingdom",short:"GB",ll:[-3,54.5],imports:6.1,exports:10.1},
    {id:"BRA",name:"Brazil",short:"BR",ll:[-52,-14],imports:null,exports:null},
    {id:"COL",name:"Colombia",short:"CO",ll:[-74,4],imports:null,exports:null},
    {id:"IND",name:"India",short:"IN",ll:[79,22],imports:null,exports:null},
    {id:"IRL",name:"Ireland",short:"IE",ll:[-8,53],imports:null,exports:null}
  ],
  industries: [
    {id:"auto",name:"Automotive",product:"Gasoline passenger car",code:"8703.23.01",base:2.5,icon:"car",detail:"Spark-ignition passenger vehicle, engine capacity over 1,500 cc and up to 3,000 cc.",partners:["JPN","DEU","MEX","CAN","KOR"],amount:25000,source:"https://learning.usitc.gov/hts-docs/documents/Chapter%2087.pdf#page=6",impact:"Dealerships and carmakers may absorb a portion of the added cost, raise prices, or change sourcing.",prefer:["MEX","CAN","KOR"]},
    {id:"chips",name:"Semiconductors",product:"Processor / controller chip",code:"8542.31.00",base:0,icon:"chip",detail:"Electronic integrated circuits classified as processors or controllers.",partners:["CHN","TWN","KOR","JPN"],amount:10000,source:"https://learning.usitc.gov/hts-docs/documents/Chapter%2085.pdf#page=81",impact:"A chip tariff can affect the cost of electronics, cars, and equipment that use imported components."},
    {id:"apparel",name:"Apparel & footwear",product:"Cotton knitted T-shirt",code:"6109.10.00",base:16.5,icon:"shirt",detail:"Knitted or crocheted T-shirts, singlets and similar garments made of cotton.",partners:["VNM","CHN","MEX","THA"],amount:1000,source:"https://hts.usitc.gov/search?query=6109",impact:"Clothing retailers may renegotiate orders, change factories, accept lower margins, or change shelf prices.",prefer:["MEX"]},
    {id:"metals",name:"Steel & materials",product:"Hot-rolled steel coil",code:"7208.39.00",base:0,icon:"layers",detail:"Certain hot-rolled iron/nonalloy steel in coils, width ≥600 mm, thickness under 3 mm.",partners:["DEU","GBR","CAN","MEX","JPN","KOR"],amount:10000,source:"https://hts.usitc.gov/search?query=7208.39.00",impact:"Metal costs affect construction, manufacturing, appliances, and automotive suppliers."},
    {id:"electronics",name:"Consumer electronics",product:"Portable laptop computer",code:"8471.30.01",base:0,icon:"monitor",detail:"Portable automatic data processing machine weighing no more than 10 kg, with CPU, keyboard and display.",partners:["CHN","VNM","TWN","MEX"],amount:1000,source:"https://learning.usitc.gov/hts-docs/documents/Chapter%2084.pdf#page=104",impact:"Retailers may diversify assembly locations, change their margins, or pass part of added costs to buyers."},
    {id:"food",name:"Food & agriculture",product:"Roasted, non-decaf coffee",code:"0901.21.00",base:0,icon:"coffee",detail:"Roasted coffee, not decaffeinated. Green coffee is a separate classification.",partners:["BRA","COL","VNM","MEX"],amount:1000,source:"https://hts.usitc.gov/search?query=0901",impact:"Coffee importers and roasters must weigh duty costs against harvest prices, freight and supplier quality."},
    {id:"pharma",name:"Pharmaceuticals",product:"Certain packaged medicaments",code:"3004.90.92",base:0,icon:"pill",detail:"Other medicaments classified under 3004.90.92 in measured doses or retail packs; exact drug matters.",partners:["IRL","DEU","IND","GBR"],amount:10000,source:"https://hts.usitc.gov/search?query=30049",impact:"Drug manufacturers face complex supply chains; a change in duty may affect purchasing costs but not necessarily retail prices."}
  ],
  provisions: {
    "auto:JPN": {rate:15,additional:12.5,program:"Section 232 · U.S.–Japan agreement",code:"9903.94.41",kind:"combined",source:"https://content.govdelivery.com/accounts/USDHSCBP/bulletins/3f2c91c",current:"https://hts.usitc.gov/search?query=9903.94.41",notes:"For covered Japan-origin vehicles with Column 1 below 15%, CBP specifies a combined 15% rate under this heading, not 15% on top of the base."},
    "auto:DEU": {rate:15,additional:12.5,program:"Section 232 · U.S.–EU framework",code:"9903.94.51",kind:"combined",source:"https://content.govdelivery.com/accounts/USDHSCBP/bulletins/3f4360e",current:"https://hts.usitc.gov/search?query=9903.94.51",notes:"For covered EU-origin vehicles with Column 1 below 15%, the combined Column 1 and Section 232 rate is 15%. Germany is an EU member."},
    "auto:KOR": {rate:15,additional:12.5,program:"Section 232 · U.S.–Korea deal",code:"9903.94.61",kind:"combined",source:"https://content.govdelivery.com/bulletins/gd/USDHSCBP-3fe2566",current:"https://hts.usitc.gov/search?query=9903.94",notes:"For covered Korea-origin vehicles, the combined rate uses the applicable Column 1 rate (general or valid KORUS preference); the example assumes the general 2.5% rate."},
    "metals:DEU": {rate:50,additional:50,program:"Section 232 · primary steel",code:"9903.82.02",kind:"additional232",source:"https://content.govdelivery.com/accounts/USDHSCBP/bulletins/41aa83d",current:"https://hts.usitc.gov/search?query=9903.82.02",notes:"For covered steel under Chapter 99 Note 16(c), CBP documents a 50% additional duty on the full customs value. This example assumes non-exempt steel, not a reduced-rate or qualifying U.S.-content exception."},
    "metals:JPN": {rate:50,additional:50,program:"Section 232 · primary steel",code:"9903.82.02",kind:"additional232",source:"https://content.govdelivery.com/accounts/USDHSCBP/bulletins/41aa83d",current:"https://hts.usitc.gov/search?query=9903.82.02",notes:"For covered steel under Chapter 99 Note 16(c), the ordinary additional duty is 50%. This example assumes no reduced-rate or other exception."},
    "metals:GBR": {rate:25,additional:25,program:"Section 232 · qualifying UK steel",code:"9903.82.04",kind:"additional232",source:"https://content.govdelivery.com/accounts/USDHSCBP/bulletins/41aa83d",current:"https://hts.usitc.gov/search?query=9903.82.04",notes:"Conditional example: the UK-origin steel must meet the 95% UK melted-and-poured requirement under Note 16(d). If it does not qualify, this reduced rate may not apply."},
    "chips:CHN": {rate:50,additional:50,program:"Section 301 · China four-year review",code:"9903.91.05",kind:"additional",source:"https://hts.usitc.gov/search?query=9903.91.04",current:"https://ustr.gov/about-us/policy-offices/press-office/press-releases/2024/december/ustr-increases-tariffs-under-section-301-tungsten-products-wafers-and-polysilicon-concluding",notes:"HTS Chapter 99 Note 31(f) lists 8542.31.00 for an additional 50% Section 301 duty. Other duties, exclusions and stacking rules have not been calculated."}
  }
};

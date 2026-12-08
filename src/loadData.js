import { d3 } from "./debug.js"

export async function loadData() {
    const [
        HEK293T_2,
        HEK293T_5,
        HEK293T_8,
        HEK293T_14,
        HEK293T_23,
        HEK293T_29,
        MCF10A_102,
        MCF10A_103,
        MCF10A_104,
        MCF10A_106,
        MCF10A_107,
        MCF10A_108,
        MCF10A_110,
        MCF10A_111,
        MCF10A_113,
        MDA_MB_231_1,
        MDA_MB_231_2,
        MDA_MB_231_3,
        MDA_MB_231_4,
        MDA_MB_231_5,
        MDA_MB_231_6,
        U87_1,
        U87_2,
        U87_3,
        U87_4,
        summary,
    ] = await Promise.all([
        d3.csv("data/GT/HEK293T/GT_FLD_2.csv"),
        d3.csv("data/GT/HEK293T/GT_FLD_5.csv"),
        d3.csv("data/GT/HEK293T/GT_FLD_8.csv"),
        d3.csv("data/GT/HEK293T/GT_FLD_14.csv"),
        d3.csv("data/GT/HEK293T/GT_FLD_23.csv"),
        d3.csv("data/GT/HEK293T/GT_FLD_29.csv"),
        d3.csv("data/GT/MCF10A/GT_FLD_102.csv"),
        d3.csv("data/GT/MCF10A/GT_FLD_103.csv"),
        d3.csv("data/GT/MCF10A/GT_FLD_104.csv"),
        d3.csv("data/GT/MCF10A/GT_FLD_106.csv"),
        d3.csv("data/GT/MCF10A/GT_FLD_107.csv"),
        d3.csv("data/GT/MCF10A/GT_FLD_108.csv"),
        d3.csv("data/GT/MCF10A/GT_FLD_110.csv"),
        d3.csv("data/GT/MCF10A/GT_FLD_111.csv"),
        d3.csv("data/GT/MCF10A/GT_FLD_113.csv"),
        d3.csv("data/GT/MDA-MB-231/GT_FLD_1.csv"),
        d3.csv("data/GT/MDA-MB-231/GT_FLD_2.csv"),
        d3.csv("data/GT/MDA-MB-231/GT_FLD_3.csv"),
        d3.csv("data/GT/MDA-MB-231/GT_FLD_4.csv"),
        d3.csv("data/GT/MDA-MB-231/GT_FLD_5.csv"),
        d3.csv("data/GT/MDA-MB-231/GT_FLD_6.csv"),
        d3.csv("data/GT/U87/GT_FLD_1.csv"),
        d3.csv("data/GT/U87/GT_FLD_2.csv"),
        d3.csv("data/GT/U87/GT_FLD_3.csv"),
        d3.csv("data/GT/U87/GT_FLD_4.csv"),
        d3.csv("data/GT/summary.csv"),
    ])
    const HEK293T = {
        FLD_2: HEK293T_2,
        FLD_5: HEK293T_5,
        FLD_8: HEK293T_8,
        FLD_14: HEK293T_14,
        FLD_23: HEK293T_23,
        FLD_29: HEK293T_29,
    }
    const MCF10A = {
        FLD_102: MCF10A_102,
        FLD_103: MCF10A_103,
        FLD_104: MCF10A_104,
        FLD_106: MCF10A_106,
        FLD_107: MCF10A_107,
        FLD_108: MCF10A_108,
        FLD_110: MCF10A_110,
        FLD_111: MCF10A_111,
        FLD_113: MCF10A_113,
    }
    const MDA_MB_231 = {
        FLD_1: MDA_MB_231_1,
        FLD_2: MDA_MB_231_2,
        FLD_3: MDA_MB_231_3,
        FLD_4: MDA_MB_231_4,
        FLD_5: MDA_MB_231_5,
        FLD_6: MDA_MB_231_6,
    }
    const U87 = {
        FLD_1: U87_1,
        FLD_2: U87_2,
        FLD_3: U87_3,
        FLD_4: U87_4,
    }

    //HEK293T_2.forEach((d) => (d.lineage = "HEK293T-FLD_2"))
    //HEK293T_5.forEach((d) => (d.lineage = "HEK293T-FLD_5"))
    //HEK293T_8.forEach((d) => (d.lineage = "HEK293T-FLD_8"))
    //HEK293T_14.forEach((d) => (d.lineage = "HEK293T-FLD_14"))
    //HEK293T_23.forEach((d) => (d.lineage = "HEK293T-FLD_23"))
    //HEK293T_29.forEach((d) => (d.lineage = "HEK293T-FLD_29"))
    //
    //MCF10A_102.forEach((d) => (d.lineage = "MCF10A-FLD_102"))
    //MCF10A_103.forEach((d) => (d.lineage = "MCF10A-FLD_103"))
    //MCF10A_104.forEach((d) => (d.lineage = "MCF10A-FLD_104"))
    //MCF10A_106.forEach((d) => (d.lineage = "MCF10A-FLD_106"))
    //MCF10A_107.forEach((d) => (d.lineage = "MCF10A-FLD_107"))
    //MCF10A_108.forEach((d) => (d.lineage = "MCF10A-FLD_108"))
    //MCF10A_110.forEach((d) => (d.lineage = "MCF10A-FLD_110"))
    //MCF10A_111.forEach((d) => (d.lineage = "MCF10A-FLD_111"))
    //MCF10A_113.forEach((d) => (d.lineage = "MCF10A-FLD_113"))
    //
    //MDA_MB_231_1.forEach((d) => (d.lineage = "MDA-MB-231-FLD_1"))
    //MDA_MB_231_2.forEach((d) => (d.lineage = "MDA-MB-231-FLD_2"))
    //MDA_MB_231_3.forEach((d) => (d.lineage = "MDA-MB-231-FLD_3"))
    //MDA_MB_231_4.forEach((d) => (d.lineage = "MDA-MB-231-FLD_4"))
    //MDA_MB_231_5.forEach((d) => (d.lineage = "MDA-MB-231-FLD_5"))
    //MDA_MB_231_6.forEach((d) => (d.lineage = "MDA-MB-231-FLD_6"))
    //
    //U87_1.forEach((d) => (d.lineage = "U87-FLD_1"))
    //U87_2.forEach((d) => (d.lineage = "U87-FLD_2"))
    //U87_3.forEach((d) => (d.lineage = "U87-FLD_3"))
    //U87_4.forEach((d) => (d.lineage = "U87-FLD_4"))

    return {
        HEK293T: HEK293T,
        MCF10A: MCF10A,
        ["MDA-MB-231"]: MDA_MB_231,
        U87: U87,
        summary: summary,
    }
}

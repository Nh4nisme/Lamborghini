package com.lamborghini.dto.admin.statistics;

public record AccountStatisticsResponse(
        int quarter,
        int year,
        long totalAccounts,
        long customerCount,
        long dealerCount,
        long adminCount,
        long activeAccounts,
        long lockedAccounts,
        long totalCustomers,
        long newCustomersInQuarter
) {}

package com.lamborghini.dto.admin.statistics;

import java.util.List;

public record OverviewStatisticsResponse(
        int quarter,
        int year,
        boolean showroomScoped,
        long totalCustomers,
        long newCustomersInQuarter,
        long totalAppointmentsInQuarter,
        long pendingAppointmentsCount,
        long upcomingConfirmedCount,
        Long totalConfigurations,
        Long newConfigurationsInQuarter,
        Long activeCars,
        Long activeSeries,
        Long totalCars,
        long activeShowrooms,
        long totalDealers,
        long pendingTransfersCount,
        List<QuarterTrendItem> quarterlyTrend,
        AppointmentStatusSummary statusSummary
) {
    public record QuarterTrendItem(
            int quarter,
            String label,
            long appointments,
            long configurations
    ) {}
}

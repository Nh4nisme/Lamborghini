package com.lamborghini.dto.admin.statistics;

import java.util.List;

public record ConfigurationStatisticsResponse(
        int quarter,
        int year,
        long totalConfigurationsInQuarter,
        List<TopModelConfigItem> topModels,
        List<PopularOptionItem> popularOptions,
        long averageValue,
        long totalValue,
        long sharedCount,
        double sharedPercentage,
        long attachedToAppointmentCount,
        double attachedPercentage
) {
    public record TopModelConfigItem(
            Integer maXe,
            String tenPhienBan,
            long configCount,
            long appointmentCount
    ) {}

    public record PopularOptionItem(
            String groupName,
            String optionName,
            long count,
            double percentage
    ) {}
}

package com.lamborghini.dto.admin.statistics;

import java.util.List;

public record CatalogStatisticsResponse(
        long totalCars,
        long activeCars,
        long draftCars,
        long activeSeries,
        List<SeriesCarCountItem> carsBySeries,
        long availableOptions,
        long hiddenOptions,
        long availableParts,
        long activeShowrooms,
        long totalDealers
) {
    public record SeriesCarCountItem(
            String tenDongXe,
            long count
    ) {}
}

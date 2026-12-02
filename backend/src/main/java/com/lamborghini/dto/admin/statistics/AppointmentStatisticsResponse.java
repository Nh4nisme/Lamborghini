package com.lamborghini.dto.admin.statistics;

import java.util.List;

public record AppointmentStatisticsResponse(
        int quarter,
        int year,
        long pendingAppointmentsCount,
        long pendingTransfersCount,
        List<PendingQueueItem> queue,
        TransferSummary transferSummary,
        AppointmentStatusSummary statusSummary,
        List<ShowroomStatItem> byShowroom,
        List<DealerStatItem> byDealer,
        long totalDealers,
        long confirmedAppointmentsCount,
        long otherDealersAppointmentsCount
) {
    public record PendingQueueItem(
            Integer id,
            String code,
            String title,
            String detail,
            String type
    ) {}

    public record TransferSummary(
            long pending,
            long approved,
            long rejected
    ) {}

    public record ShowroomStatItem(
            Integer maShowroom,
            String tenShowroom,
            long count
    ) {}

    public record DealerStatItem(
            Integer maNv,
            String hoTen,
            String tenShowroom,
            long count
    ) {}
}

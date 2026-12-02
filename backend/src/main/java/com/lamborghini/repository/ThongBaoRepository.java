package com.lamborghini.repository;

import com.lamborghini.entity.ThongBao;
import org.springframework.data.jpa.repository.JpaRepository;

//Son: Repository này do s0nwchef tạo mới (commit 49c8caa)
public interface ThongBaoRepository extends JpaRepository<ThongBao, Integer> {
}

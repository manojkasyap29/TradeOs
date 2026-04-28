package com.globaltradeos.repository;

import com.globaltradeos.entity.HsCode;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.math.BigDecimal;
import java.util.List;

@Repository
public interface HsCodeRepository extends JpaRepository<HsCode, String> {

    List<HsCode> findByDutyRateLessThanEqual(BigDecimal maxRate);
    List<HsCode> findByDutyRateGreaterThan(BigDecimal minRate);
    List<HsCode> findByDescriptionContainingIgnoreCase(String keyword);

    @Query("SELECT h FROM HsCode h WHERE h.dutyRate BETWEEN :min AND :max")
    List<HsCode> findByDutyRateBetween(@Param("min") BigDecimal min,
                                        @Param("max") BigDecimal max);
}

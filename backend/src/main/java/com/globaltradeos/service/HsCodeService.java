package com.globaltradeos.service;

import com.globaltradeos.entity.HsCode;
import com.globaltradeos.repository.HsCodeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class HsCodeService {

    private final HsCodeRepository hsCodeRepository;

    public List<HsCode> findAll() {
        return hsCodeRepository.findAll();
    }

    public Optional<HsCode> findById(String hsCode) {
        return hsCodeRepository.findById(hsCode);
    }

    public List<HsCode> findByDutyRateRange(BigDecimal min, BigDecimal max) {
        return hsCodeRepository.findByDutyRateBetween(min, max);
    }

    public List<HsCode> search(String keyword) {
        return hsCodeRepository.findByDescriptionContainingIgnoreCase(keyword);
    }

    public HsCode save(HsCode hsCode) {
        return hsCodeRepository.save(hsCode);
    }

    public HsCode update(String code, HsCode updated) {
        return hsCodeRepository.findById(code).map(h -> {
            h.setDescription(updated.getDescription());
            h.setDutyRate(updated.getDutyRate());
            return hsCodeRepository.save(h);
        }).orElseThrow(() -> new RuntimeException("HS Code not found: " + code));
    }

    public void delete(String hsCode) {
        hsCodeRepository.deleteById(hsCode);
    }
}

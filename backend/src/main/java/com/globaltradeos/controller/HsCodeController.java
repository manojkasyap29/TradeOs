package com.globaltradeos.controller;

import com.globaltradeos.entity.HsCode;
import com.globaltradeos.service.HsCodeService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api/hs-codes")
@RequiredArgsConstructor
public class HsCodeController {

    private final HsCodeService hsCodeService;

    @GetMapping
    public ResponseEntity<List<HsCode>> getAll() {
        return ResponseEntity.ok(hsCodeService.findAll());
    }

    @GetMapping("/{code}")
    public ResponseEntity<HsCode> getById(@PathVariable String code) {
        return hsCodeService.findById(code)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/search")
    public ResponseEntity<List<HsCode>> search(@RequestParam String keyword) {
        return ResponseEntity.ok(hsCodeService.search(keyword));
    }

    @GetMapping("/duty-range")
    public ResponseEntity<List<HsCode>> getByDutyRange(
            @RequestParam BigDecimal min,
            @RequestParam BigDecimal max) {
        return ResponseEntity.ok(hsCodeService.findByDutyRateRange(min, max));
    }

    @PostMapping
    public ResponseEntity<HsCode> create(@RequestBody HsCode hsCode) {
        return ResponseEntity.status(HttpStatus.CREATED).body(hsCodeService.save(hsCode));
    }

    @PutMapping("/{code}")
    public ResponseEntity<HsCode> update(@PathVariable String code,
                                         @RequestBody HsCode hsCode) {
        return ResponseEntity.ok(hsCodeService.update(code, hsCode));
    }

    @DeleteMapping("/{code}")
    public ResponseEntity<Void> delete(@PathVariable String code) {
        hsCodeService.delete(code);
        return ResponseEntity.noContent().build();
    }
}

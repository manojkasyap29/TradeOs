package com.globaltradeos.service;

import com.globaltradeos.entity.Country;
import com.globaltradeos.repository.CountryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class CountryService {

    private final CountryRepository countryRepository;

    public List<Country> findAll() {
        return countryRepository.findAll();
    }

    public Optional<Country> findById(Integer id) {
        return countryRepository.findById(id);
    }

    public Optional<Country> findByIsoCode(String isoCode) {
        return countryRepository.findByIsoCode(isoCode);
    }

    public Country save(Country country) {
        return countryRepository.save(country);
    }

    public Country update(Integer id, Country updated) {
        return countryRepository.findById(id).map(c -> {
            c.setCountryName(updated.getCountryName());
            c.setIsoCode(updated.getIsoCode());
            return countryRepository.save(c);
        }).orElseThrow(() -> new RuntimeException("Country not found with id: " + id));
    }

    public void delete(Integer id) {
        countryRepository.deleteById(id);
    }
}

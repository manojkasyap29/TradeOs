package com.globaltradeos.repository;

import com.globaltradeos.entity.Country;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.Optional;

@Repository
public interface CountryRepository extends JpaRepository<Country, Integer> {

    Optional<Country> findByIsoCode(String isoCode);
    Optional<Country> findByCountryName(String countryName);
    boolean existsByIsoCode(String isoCode);
    boolean existsByCountryName(String countryName);
}

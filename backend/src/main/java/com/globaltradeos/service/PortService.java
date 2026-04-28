package com.globaltradeos.service;

import com.globaltradeos.entity.Port;
import com.globaltradeos.repository.CountryRepository;
import com.globaltradeos.repository.PortRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class PortService {

    private final PortRepository portRepository;
    private final CountryRepository countryRepository;

    public List<Port> findAll() {
        return portRepository.findAll();
    }

    public Optional<Port> findById(Integer id) {
        return portRepository.findById(id);
    }

    public List<Port> findByCountry(Integer countryId) {
        return portRepository.findByCountry_CountryId(countryId);
    }

    public List<Port> findByTransportType(String type) {
        return portRepository.findByTransportType(type);
    }

    public Port save(Port port) {
        return portRepository.save(port);
    }

    public Port update(Integer id, Port updated) {
        return portRepository.findById(id).map(p -> {
            p.setPortName(updated.getPortName());
            p.setTransportType(updated.getTransportType());
            if (updated.getCountry() != null) {
                p.setCountry(countryRepository.findById(updated.getCountry().getCountryId())
                        .orElse(p.getCountry()));
            }
            return portRepository.save(p);
        }).orElseThrow(() -> new RuntimeException("Port not found with id: " + id));
    }

    public void delete(Integer id) {
        portRepository.deleteById(id);
    }
}

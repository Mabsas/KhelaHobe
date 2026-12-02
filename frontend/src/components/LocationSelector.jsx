
import { useEffect, useState } from "react";
import { MapPin } from "lucide-react";
import api from "../services/api";

function LocationSelector({
  onChange,
  includeArea = true,
  initialDivisionId = "",
  initialDistrictId = "",
  initialAreaId = "",
}) {
  const [divisions, setDivisions] = useState([]);
  const [districts, setDistricts] = useState([]);
  const [areas, setAreas] = useState([]);

  const [divisionId, setDivisionId] = useState("");
  const [districtId, setDistrictId] = useState("");
  const [areaId, setAreaId] = useState("");

  const [loadingDivisions, setLoadingDivisions] = useState(true);
  const [loadingDistricts, setLoadingDistricts] = useState(false);
  const [loadingAreas, setLoadingAreas] = useState(false);

  const [error, setError] = useState("");

  // Load divisions.
  useEffect(() => {
    const fetchDivisions = async () => {
      try {
        setLoadingDivisions(true);
        const response = await api.get("/locations/divisions");
        setDivisions(response.data.divisions || []);
      } catch (err) {
        console.error("Failed to load divisions:", err);
        setError("Unable to load divisions.");
      } finally {
        setLoadingDivisions(false);
      }
    };

    fetchDivisions();
  }, []);

  // Preload the selected location when editing a venue.
  useEffect(() => {
    if (!initialDivisionId) return;

    let active = true;

    const loadInitialLocation = async () => {
      setDivisionId(String(initialDivisionId));
      setDistrictId(String(initialDistrictId || ""));
      setAreaId(String(initialAreaId || ""));

      try {
        setLoadingDistricts(true);

        const districtResponse = await api.get("/locations/districts", {
          params: { divisionId: initialDivisionId },
        });

        if (!active) return;

        setDistricts(districtResponse.data.districts || []);
      } catch (err) {
        if (active) {
          console.error("Failed to load districts:", err);
          setError("Unable to load districts.");
        }
      } finally {
        if (active) setLoadingDistricts(false);
      }

      if (!includeArea || !initialDistrictId) return;

      try {
        setLoadingAreas(true);

        const areaResponse = await api.get("/locations/areas", {
          params: { districtId: initialDistrictId },
        });

        if (!active) return;

        setAreas(areaResponse.data.areas || []);
      } catch (err) {
        if (active) {
          console.error("Failed to load areas:", err);
          setError("Unable to load areas.");
        }
      } finally {
        if (active) setLoadingAreas(false);
      }
    };

    loadInitialLocation();

    return () => {
      active = false;
    };
  }, [
    initialDivisionId,
    initialDistrictId,
    initialAreaId,
    includeArea,
  ]);

  const handleDivisionChange = async (event) => {
    const selectedId = event.target.value;

    setDivisionId(selectedId);
    setDistrictId("");
    setAreaId("");

    setDistricts([]);
    setAreas([]);
    setError("");

    onChange?.({
      divisionId: selectedId,
      districtId: "",
      areaId: "",
    });

    if (!selectedId) return;

    try {
      setLoadingDistricts(true);

      const response = await api.get("/locations/districts", {
        params: { divisionId: selectedId },
      });

      setDistricts(response.data.districts || []);
    } catch (err) {
      console.error("Failed to load districts:", err);
      setError("Unable to load districts.");
    } finally {
      setLoadingDistricts(false);
    }
  };

  const handleDistrictChange = async (event) => {
    const selectedId = event.target.value;

    setDistrictId(selectedId);
    setAreaId("");
    setAreas([]);
    setError("");

    onChange?.({
      divisionId,
      districtId: selectedId,
      areaId: "",
    });

    if (!selectedId || !includeArea) return;

    try {
      setLoadingAreas(true);

      const response = await api.get("/locations/areas", {
        params: { districtId: selectedId },
      });

      setAreas(response.data.areas || []);
    } catch (err) {
      console.error("Failed to load areas:", err);
      setError("Unable to load areas.");
    } finally {
      setLoadingAreas(false);
    }
  };

  const handleAreaChange = (event) => {
    const selectedId = event.target.value;

    setAreaId(selectedId);
    setError("");

    onChange?.({
      divisionId,
      districtId,
      areaId: selectedId,
    });
  };

  const selectClass =
    "w-full bg-transparent text-sm font-medium text-slate-800 outline-none disabled:cursor-not-allowed disabled:opacity-50";

  const wrapperClass =
    "rounded-xl border border-slate-200 p-3.5 transition focus-within:border-blue-400";

  return (
    <div className="space-y-2">
      <div
        className={`grid grid-cols-1 gap-3 ${
          includeArea ? "sm:grid-cols-3" : "sm:grid-cols-2"
        }`}
      >
        {/* Division */}
        <div className={wrapperClass}>
          <label className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
            <MapPin size={14} />
            Division
          </label>

          <select
            value={divisionId}
            onChange={handleDivisionChange}
            disabled={loadingDivisions}
            className={selectClass}
          >
            <option value="">
              {loadingDivisions ? "Loading..." : "Select division"}
            </option>

            {divisions.map((division) => (
              <option key={division.id} value={division.id}>
                {division.name}
              </option>
            ))}
          </select>
        </div>

        {/* District */}
        <div className={wrapperClass}>
          <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-500">
            District
          </label>

          <select
            value={districtId}
            onChange={handleDistrictChange}
            disabled={!divisionId || loadingDistricts}
            className={selectClass}
          >
            <option value="">
              {!divisionId
                ? "Select division first"
                : loadingDistricts
                  ? "Loading..."
                  : "Select district"}
            </option>

            {districts.map((district) => (
              <option key={district.id} value={district.id}>
                {district.name}
              </option>
            ))}
          </select>
        </div>

        {/* Area */}
        {includeArea && (
          <div className={wrapperClass}>
            <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-500">
              Area
            </label>

            <select
              value={areaId}
              onChange={handleAreaChange}
              disabled={!districtId || loadingAreas}
              className={selectClass}
            >
              <option value="">
                {!districtId
                  ? "Select district first"
                  : loadingAreas
                    ? "Loading..."
                    : "Select area"}
              </option>

              {areas.map((area) => (
                <option key={area.id} value={area.id}>
                  {area.name}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {error && (
        <p className="text-xs font-medium text-red-600">{error}</p>
      )}
    </div>
  );
}

export default LocationSelector;

import java.io.*;
import java.util.*;

public class Brute {
    static void permute(int[] a, int k, TreeSet<String> out) {
        if (k == a.length) {
            StringBuilder sb = new StringBuilder();
            for (int v : a) sb.append(v);
            out.add(sb.toString());
            return;
        }
        for (int i = k; i < a.length; i++) {
            int t = a[k]; a[k] = a[i]; a[i] = t;
            permute(a, k + 1, out);
            t = a[k]; a[k] = a[i]; a[i] = t;
        }
    }

    static int[] solve(int[] nums) {
        TreeSet<String> all = new TreeSet<>();
        permute(nums.clone(), 0, all);
        List<String> list = new ArrayList<>(all);
        StringBuilder cur = new StringBuilder();
        for (int v : nums) cur.append(v);
        int i = list.indexOf(cur.toString());
        String nxt = (i + 1 < list.size()) ? list.get(i + 1) : list.get(0);
        int[] out = new int[nxt.length()];
        for (int k = 0; k < nxt.length(); k++) out[k] = nxt.charAt(k) - '0';
        return out;
    }

    static int[] ints(String s) {
        s = s.trim();
        if (s.isEmpty()) return new int[0];
        String[] p = s.split(",");
        int[] a = new int[p.length];
        for (int i = 0; i < p.length; i++) a[i] = Integer.parseInt(p[i].trim());
        return a;
    }

    static String format(int[] v) {
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < v.length; i++) { if (i > 0) sb.append(','); sb.append(v[i]); }
        return sb.toString();
    }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringBuilder out = new StringBuilder();
        String line;
        while ((line = br.readLine()) != null) out.append(format(solve(ints(line.split(";", -1)[0])))).append('\n');
        System.out.print(out);
    }
}
